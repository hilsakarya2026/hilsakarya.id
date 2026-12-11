import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const statusSchema = z.object({
  status: z.enum(["PENDING_PAYMENT", "CONFIRMED", "COMPLETED", "CANCELLED"]),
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
    const parsed = statusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    }

    const nextStatus = parsed.data.status;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findFirst({
        where: { id, storeId: ctx.store!.id },
        include: { items: true },
      });

      if (!existing) {
        throw new Error("NOT_FOUND");
      }

      if (existing.status !== "CANCELLED" && nextStatus === "CANCELLED") {
        // Restore product stock when an active order is cancelled
        for (const item of existing.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      } else if (existing.status === "CANCELLED" && nextStatus !== "CANCELLED") {
        // Re-reserve stock if a cancelled order is reopened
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

      return tx.order.update({
        where: { id },
        data: { status: nextStatus },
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
        { error: "Stok produk tidak mencukupi untuk mengaktifkan ulang pesanan" },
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
