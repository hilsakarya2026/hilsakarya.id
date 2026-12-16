import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import {
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  ShiftStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { getPairedPosStoreId } from "@/lib/pos-device";
import { generateOrderCode } from "@/lib/format";

const syncAttendanceSchema = z.object({
  localId: z.string().min(4),
  cashierId: z.string().min(1),
  clockInAt: z.string(),
  clockOutAt: z.string().nullable().optional(),
  deviceInfo: z.string().max(200).nullable().optional(),
});

const syncShiftSchema = z.object({
  localShiftId: z.string().min(4),
  staffCashierId: z.string().nullable().optional(),
  openingCash: z.number().int().min(0),
  closingCash: z.number().int().min(0).nullable().optional(),
  expectedCash: z.number().int().min(0).nullable().optional(),
  difference: z.number().int().nullable().optional(),
  cashSales: z.number().int().min(0).optional(),
  nonCashSales: z.number().int().min(0).optional(),
  cashIn: z.number().int().min(0).optional(),
  cashOut: z.number().int().min(0).optional(),
  notes: z.string().max(300).nullable().optional(),
  status: z.enum(["OPEN", "CLOSED"]),
  openedAt: z.string(),
  closedAt: z.string().nullable().optional(),
});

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
  localShiftId: z.string().nullable().optional(),
  cashierId: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

const batchSchema = z.object({
  orders: z.array(syncOrderSchema).max(50).optional().default([]),
  shifts: z.array(syncShiftSchema).max(30).optional().default([]),
  attendances: z.array(syncAttendanceSchema).max(50).optional().default([]),
});

export async function POST(req: Request) {
  let storeId = await getPairedPosStoreId();
  let storeSlug: string | null = null;

  const ctx = await requireMerchantOrStaffContext();
  if (!storeId && ctx?.store) {
    storeId = ctx.store.id;
    storeSlug = ctx.store.slug;
  }

  if (!storeId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true, slug: true, isActive: true },
  });

  if (!store || !store.isActive) {
    return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
  }
  storeSlug = store.slug;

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

    // Valid cashier IDs belonging to this store (tenant isolation)
    const storeCashiers = await prisma.cashier.findMany({
      where: { storeId },
      select: { id: true },
    });
    const validCashierIds = new Set(storeCashiers.map((c) => c.id));

    // 1. Sync Attendances (idempotent & strictly tenant-isolated via storeId check)
    const syncedAttendances: string[] = [];
    for (const att of parsed.data.attendances) {
      if (!validCashierIds.has(att.cashierId)) continue;
      const existingAtt = await prisma.attendance.findUnique({
        where: { localId: att.localId },
        select: { id: true, storeId: true },
      });
      if (existingAtt) {
        if (existingAtt.storeId !== storeId) continue; // Prevent cross-tenant overwrite
        await prisma.attendance.update({
          where: { id: existingAtt.id },
          data: {
            clockOutAt: att.clockOutAt ? new Date(att.clockOutAt) : undefined,
            syncStatus: "SYNCED",
          },
        });
      } else {
        await prisma.attendance.create({
          data: {
            localId: att.localId,
            storeId,
            cashierId: att.cashierId,
            clockInAt: new Date(att.clockInAt),
            clockOutAt: att.clockOutAt ? new Date(att.clockOutAt) : null,
            deviceInfo: att.deviceInfo || null,
            syncStatus: "SYNCED",
          },
        });
      }
      syncedAttendances.push(att.localId);
    }

    // 2. Sync Shifts (idempotent & strictly tenant-isolated via storeId check)
    // IMPORTANT: Initialize cashSales/nonCashSales to 0 on create so Step 3's
    // order increments do NOT double-count offline transactions synced in the same batch!
    const syncedShifts: { localShiftId: string; id: string }[] = [];
    const shiftIdByLocal = new Map<string, string>();
    for (const sh of parsed.data.shifts) {
      const validStaffCashierId =
        sh.staffCashierId && validCashierIds.has(sh.staffCashierId)
          ? sh.staffCashierId
          : null;

      const existingShift = await prisma.cashShift.findUnique({
        where: { localShiftId: sh.localShiftId },
        select: { id: true, storeId: true },
      });

      let upsertedId: string;
      if (existingShift) {
        if (existingShift.storeId !== storeId) continue; // Prevent cross-tenant overwrite
        const updated = await prisma.cashShift.update({
          where: { id: existingShift.id },
          data: {
            closingCash: sh.closingCash ?? undefined,
            expectedCash: sh.expectedCash ?? undefined,
            difference: sh.difference ?? undefined,
            notes: sh.notes ?? undefined,
            status: sh.status as ShiftStatus,
            closedAt: sh.closedAt ? new Date(sh.closedAt) : undefined,
          },
          select: { id: true },
        });
        upsertedId = updated.id;
      } else {
        const createdShift = await prisma.cashShift.create({
          data: {
            localShiftId: sh.localShiftId,
            storeId,
            cashierId: ctx?.session?.user?.id ?? null,
            staffCashierId: validStaffCashierId,
            openingCash: sh.openingCash,
            closingCash: sh.closingCash ?? null,
            expectedCash: sh.expectedCash ?? null,
            difference: sh.difference ?? null,
            cashSales: 0,
            nonCashSales: 0,
            cashIn: sh.cashIn ?? 0,
            cashOut: sh.cashOut ?? 0,
            notes: sh.notes || null,
            status: sh.status as ShiftStatus,
            openedAt: new Date(sh.openedAt),
            closedAt: sh.closedAt ? new Date(sh.closedAt) : null,
          },
          select: { id: true },
        });
        upsertedId = createdShift.id;
      }

      shiftIdByLocal.set(sh.localShiftId, upsertedId);
      syncedShifts.push({ localShiftId: sh.localShiftId, id: upsertedId });
    }

    // 3. Sync Orders (idempotent via offlineId)
    const syncedOrders: {
      offlineId: string;
      orderCode: string;
      alreadySynced: boolean;
    }[] = [];

    for (const input of parsed.data.orders) {
      const existing = await prisma.order.findFirst({
        where: { offlineId: input.offlineId, storeId },
        select: { orderCode: true },
      });

      if (existing) {
        syncedOrders.push({
          offlineId: input.offlineId,
          orderCode: existing.orderCode,
          alreadySynced: true,
        });
        continue;
      }

      const qtyByProduct = new Map<string, number>();
      for (const item of input.items) {
        qtyByProduct.set(
          item.productId,
          (qtyByProduct.get(item.productId) ?? 0) + item.quantity
        );
      }

      const validOrderCashierId =
        input.cashierId && validCashierIds.has(input.cashierId)
          ? input.cashierId
          : null;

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

        // Resolve shiftId from localShiftId, explicit shiftId, or store's OPEN shift
        let validShiftId: string | null = null;
        const resolvedFromLocal = input.localShiftId
          ? shiftIdByLocal.get(input.localShiftId)
          : undefined;

        const shift = resolvedFromLocal
          ? await tx.cashShift.findFirst({
              where: { id: resolvedFromLocal, storeId },
            })
          : input.localShiftId
          ? await tx.cashShift.findFirst({
              where: { localShiftId: input.localShiftId, storeId },
            })
          : input.shiftId
          ? await tx.cashShift.findFirst({
              where: { id: input.shiftId, storeId },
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
            cashierId: validOrderCashierId,
            paymentMethod: input.paymentMethod as PaymentMethod,
            status: OrderStatus.COMPLETED,
            createdAt: input.createdAt ? new Date(input.createdAt) : new Date(),
            items: { create: orderItems },
          },
        });
      });

      syncedOrders.push({
        offlineId: input.offlineId,
        orderCode: created.orderCode,
        alreadySynced: false,
      });
    }

    // 4. Reconcile CLOSED shifts synced in this batch so expectedCash & difference
    // match the authoritative DB sales totals after all orders were applied.
    for (const sh of parsed.data.shifts) {
      if (sh.status !== "CLOSED") continue;
      const dbShift = await prisma.cashShift.findFirst({
        where: { localShiftId: sh.localShiftId, storeId },
        select: {
          id: true,
          openingCash: true,
          cashSales: true,
          cashIn: true,
          cashOut: true,
          closingCash: true,
        },
      });
      if (dbShift) {
        const expectedCash =
          dbShift.openingCash + dbShift.cashSales + dbShift.cashIn - dbShift.cashOut;
        const closingCash = dbShift.closingCash ?? expectedCash;
        await prisma.cashShift.update({
          where: { id: dbShift.id },
          data: {
            expectedCash,
            difference: closingCash - expectedCash,
          },
        });
      }
    }

    if (storeSlug) {
      revalidatePath(`/s/${storeSlug}`);
    }
    revalidateTag("showcase", "max");

    return NextResponse.json(
      {
        synced: syncedOrders,
        syncedShifts,
        syncedAttendances,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POS sync error:", err);
    return NextResponse.json(
      { error: "Gagal menyinkronkan data POS" },
      { status: 500 }
    );
  }
}
