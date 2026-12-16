import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const updateOrderSchema = z.object({
  status: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "SHIPPED",
    "COMPLETED",
    "CANCELLED",
  ]),
  courier: z.string().trim().max(60).nullable().optional(),
  trackingNumber: z.string().trim().max(80).nullable().optional(),
  isRts: z.boolean().optional(),
  rtsReason: z.string().trim().max(200).nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data status / pengiriman tidak valid" },
        { status: 400 }
      );
    }

    const { status: nextStatus, courier, trackingNumber, isRts, rtsReason } =
      parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findFirst({
        where: { id, storeId: ctx.store!.id },
        include: { items: true },
      });

      if (!existing) {
        throw new Error("NOT_FOUND");
      }

      // Unified atomic stock invariant:
      // Stock is considered "released back to inventory" whenever status === "CANCELLED" OR isRts === true.
      const nextIsRts = isRts !== undefined ? isRts : existing.isRts;
      const wasReleased = existing.status === "CANCELLED" || existing.isRts;
      const willBeReleased = nextStatus === "CANCELLED" || nextIsRts;

      if (!wasReleased && willBeReleased) {
        for (const item of existing.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      } else if (wasReleased && !willBeReleased) {
        for (const item of existing.items) {
          const decremented = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (decremented.count === 0) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }
      }

      const now = new Date();
      const timestampUpdates: {
        paidAt?: Date;
        shippedAt?: Date;
        deliveredAt?: Date;
      } = {};

      if (
        (nextStatus === "CONFIRMED" ||
          nextStatus === "SHIPPED" ||
          nextStatus === "COMPLETED") &&
        !existing.paidAt
      ) {
        timestampUpdates.paidAt = now;
      }
      if (
        (nextStatus === "SHIPPED" || nextStatus === "COMPLETED") &&
        !existing.shippedAt
      ) {
        timestampUpdates.shippedAt = now;
      }
      if (nextStatus === "COMPLETED" && !existing.deliveredAt) {
        timestampUpdates.deliveredAt = now;
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          ...(courier !== undefined ? { courier: courier || null } : {}),
          ...(trackingNumber !== undefined
            ? { trackingNumber: trackingNumber || null }
            : {}),
          ...(isRts !== undefined ? { isRts } : {}),
          ...(rtsReason !== undefined ? { rtsReason: rtsReason || null } : {}),
          ...(nextStatus === "CONFIRMED" ||
          nextStatus === "SHIPPED" ||
          nextStatus === "COMPLETED"
            ? { paymentStatus: "PAID" }
            : {}),
          ...timestampUpdates,
        },
      });
    });

    revalidatePath(`/s/${ctx.store.slug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json({ order: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }
    if (msg === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        {
          error:
            "Stok produk tidak mencukupi untuk mengaktifkan ulang pesanan",
        },
        { status: 400 }
      );
    }
    console.error("Order status PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan" },
      { status: 500 }
    );
  }
}
