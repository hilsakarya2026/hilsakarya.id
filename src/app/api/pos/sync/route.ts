import { NextResponse } from "next/server";
import { z } from "zod";
import { OrderChannel, OrderStatus, PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { generateOrderCode } from "@/lib/format";

const syncOrderSchema = z.object({
  offlineId: z.string().min(4),
  orderCode: z.string().min(4).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(500),
        priceAtPurchase: z.number().int().min(0).optional(),
      })
    )
    .min(1),
  paymentMethod: z.enum(["CASH", "QRIS", "TRANSFER"]),
  cashReceived: z.number().int().min(0).nullable().optional(),
  changeAmount: z.number().int().min(0).nullable().optional(),
  customerName: z.string().trim().max(100).optional(),
  customerPhone: z.string().trim().max(30).nullable().optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  shiftId: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

const batchSchema = z.object({
  orders: z.array(syncOrderSchema).min(1).max(50),
});

export async function POST(req: Request) {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload sinkronisasi tidak valid" },
        { status: 400 }
      );
    }

    const storeId = ctx.store.id;
    const results: { offlineId: string; orderCode: string; alreadySynced: boolean }[] = [];

    for (const input of parsed.data.orders) {
      const existing = await prisma.order.findUnique({
        where: { offlineId: input.offlineId },
        select: { orderCode: true },
      });

      if (existing) {
        results.push({
          offlineId: input.offlineId,
          orderCode: existing.orderCode,
          alreadySynced: true,
        });
        continue;
      }

      const created = await prisma.$transaction(async (tx) => {
        const productIds = input.items.map((i) => i.productId);
        const dbProducts = await tx.product.findMany({
          where: { id: { in: productIds }, storeId },
        });
        const prodMap = new Map(dbProducts.map((p) => [p.id, p]));

        let totalAmount = 0;
        const orderItems: {
          productId: string;
          quantity: number;
          priceAtPurchase: number;
        }[] = [];

        for (const item of input.items) {
          const prod = prodMap.get(item.productId);
          if (!prod) continue;
          const price = prod.price;
          totalAmount += price * item.quantity;
          orderItems.push({
            productId: prod.id,
            quantity: item.quantity,
            priceAtPurchase: price,
          });

          const nextStock = Math.max(0, prod.stock - item.quantity);
          await tx.product.update({
            where: { id: prod.id },
            data: { stock: nextStock },
          });
        }

        if (orderItems.length === 0) {
          throw new Error("NO_VALID_PRODUCTS");
        }

        let validShiftId: string | null = null;
        if (input.shiftId) {
          const shift = await tx.cashShift.findFirst({
            where: { id: input.shiftId, storeId, status: "OPEN" },
          });
          if (shift) {
            validShiftId = shift.id;
            await tx.cashShift.update({
              where: { id: shift.id },
              data:
                input.paymentMethod === "CASH"
                  ? { cashSales: { increment: totalAmount } }
                  : { nonCashSales: { increment: totalAmount } },
            });
          }
        }

        const cashReceived = input.cashReceived ?? null;
        const changeAmount =
          input.paymentMethod === "CASH" && cashReceived !== null
            ? Math.max(0, cashReceived - totalAmount)
            : input.changeAmount ?? null;

        return tx.order.create({
          data: {
            orderCode: input.orderCode || generateOrderCode(),
            storeId,
            channel: OrderChannel.POS,
            customerName: input.customerName?.trim() || "Pelanggan Kasir",
            customerPhone: input.customerPhone || null,
            notes: input.notes || null,
            totalAmount,
            cashReceived,
            changeAmount,
            offlineId: input.offlineId,
            shiftId: validShiftId,
            paymentMethod: input.paymentMethod as PaymentMethod,
            status: OrderStatus.COMPLETED,
            createdAt: input.createdAt ? new Date(input.createdAt) : new Date(),
            items: { create: orderItems },
          },
        });
      });

      results.push({
        offlineId: input.offlineId,
        orderCode: created.orderCode,
        alreadySynced: false,
      });
    }

    return NextResponse.json({ synced: results }, { status: 201 });
  } catch (err) {
    console.error("POS sync error:", err);
    return NextResponse.json(
      { error: "Gagal menyinkronkan transaksi POS" },
      { status: 500 }
    );
  }
}

