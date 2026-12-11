import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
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
        {
          error:
            parsed.error.issues[0]?.message ??
            "Payload sinkronisasi tidak valid",
        },
        { status: 400 }
      );
    }

    const storeId = ctx.store.id;
    const results: {
      offlineId: string;
      orderCode: string;
      alreadySynced: boolean;
    }[] = [];

    for (const input of parsed.data.orders) {
      // Idempotency check scoped to this store
      const existing = await prisma.order.findFirst({
        where: { offlineId: input.offlineId, storeId },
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

      // Deduplicate quantities per productId to prevent double-decrement/overwrite bugs
      const qtyByProduct = new Map<string, number>();
      for (const item of input.items) {
        qtyByProduct.set(
          item.productId,
          (qtyByProduct.get(item.productId) ?? 0) + item.quantity
        );
      }

      const created = await prisma.$transaction(async (tx) => {
        const productIds = Array.from(qtyByProduct.keys());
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

        for (const [productId, quantity] of qtyByProduct.entries()) {
          const prod = prodMap.get(productId);
          if (!prod) continue;
          const price = prod.price;
          totalAmount += price * quantity;
          orderItems.push({
            productId: prod.id,
            quantity,
            priceAtPurchase: price,
          });

          const nextStock = Math.max(0, prod.stock - quantity);
          await tx.product.update({
            where: { id: prod.id },
            data: { stock: nextStock },
          });
        }

        if (orderItems.length === 0) {
          throw new Error("NO_VALID_PRODUCTS");
        }

        // Attach to specified OPEN shift, or fallback to store's currently active OPEN shift
        let validShiftId: string | null = null;
        const shift = input.shiftId
          ? await tx.cashShift.findFirst({
              where: { id: input.shiftId, storeId, status: "OPEN" },
            })
          : await tx.cashShift.findFirst({
              where: { storeId, status: "OPEN" },
              orderBy: { openedAt: "desc" },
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

    revalidatePath(`/s/${ctx.store.slug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json({ synced: results }, { status: 201 });
  } catch (err) {
    console.error("POS sync error:", err);
    return NextResponse.json(
      { error: "Gagal menyinkronkan transaksi POS" },
      { status: 500 }
    );
  }
}
