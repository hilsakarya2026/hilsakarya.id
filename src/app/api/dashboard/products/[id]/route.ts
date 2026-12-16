import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { isSafeAssetUrl } from "@/lib/security";

const patchProductSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  sku: z.string().trim().max(60).nullable().optional(),
  barcode: z.string().trim().max(64).nullable().optional(),
  rackLocation: z.string().trim().max(60).nullable().optional(),
  costPrice: z.number().int().min(0).optional(),
  price: z.number().int().min(0).optional(),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  weightGrams: z.number().int().min(1).max(100000).optional(),
  bumpProductId: z.string().trim().nullable().optional(),
  bumpDiscountPrice: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  imageUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine((v) => isSafeAssetUrl(v), "Format URL gambar produk tidak valid atau tidak aman"),
  badge: z.string().trim().max(30).nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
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
    const existing = await prisma.product.findFirst({
      where: { id, storeId: ctx.store.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = patchProductSchema.safeParse({
      ...body,
      ...(body.costPrice !== undefined ? { costPrice: Number(body.costPrice) } : {}),
      ...(body.price !== undefined ? { price: Number(body.price) } : {}),
      ...(body.compareAtPrice !== undefined
        ? {
            compareAtPrice:
              body.compareAtPrice === "" || body.compareAtPrice === null
                ? null
                : Number(body.compareAtPrice),
          }
        : {}),
      ...(body.weightGrams !== undefined
        ? { weightGrams: Number(body.weightGrams) }
        : {}),
      ...(body.bumpProductId !== undefined
        ? { bumpProductId: body.bumpProductId || null }
        : {}),
      ...(body.bumpDiscountPrice !== undefined
        ? {
            bumpDiscountPrice:
              body.bumpDiscountPrice === "" || body.bumpDiscountPrice === null
                ? null
                : Number(body.bumpDiscountPrice),
          }
        : {}),
      ...(body.stock !== undefined ? { stock: Number(body.stock) } : {}),
      ...(body.sortOrder !== undefined
        ? { sortOrder: Number(body.sortOrder) }
        : {}),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    if (parsed.data.bumpProductId) {
      if (parsed.data.bumpProductId === id) {
        return NextResponse.json(
          { error: "Produk Order Bump tidak boleh sama dengan produk utama" },
          { status: 400 }
        );
      }
      const bumpOwned = await prisma.product.findFirst({
        where: { id: parsed.data.bumpProductId, storeId: ctx.store.id },
        select: { id: true },
      });
      if (!bumpOwned) {
        return NextResponse.json(
          { error: "Produk Order Bump tidak ditemukan di toko Anda" },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: parsed.data,
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${ctx.store.slug}`);

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("Product PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.product.findFirst({
      where: { id, storeId: ctx.store.id },
      include: { _count: { select: { orderItems: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing._count.orderItems > 0) {
      // Preserve order history integrity by archiving instead of hard-delete
      const archived = await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      revalidatePath(`/s/${ctx.store.slug}`);
      return NextResponse.json({
        archived: true,
        product: archived,
        message: "Produk dinonaktifkan karena sudah memiliki riwayat pesanan.",
      });
    }

    await prisma.product.delete({ where: { id } });
    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${ctx.store.slug}`);

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Product DELETE error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}

