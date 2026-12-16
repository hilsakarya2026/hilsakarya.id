import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { generateUniqueProductSlug } from "@/lib/slug";
import { resolveStorePlanLimits } from "@/lib/plan-limits";
import { isSafeAssetUrl } from "@/lib/security";

const productSchema = z.object({
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120),
  description: z.string().trim().max(1000).nullable().optional(),
  sku: z.string().trim().max(60).nullable().optional(),
  barcode: z.string().trim().max(64).nullable().optional(),
  rackLocation: z.string().trim().max(60).nullable().optional(),
  costPrice: z.number().int().min(0, "HPP tidak boleh negatif").default(0),
  price: z.number().int().min(0, "Harga tidak boleh negatif"),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  weightGrams: z.number().int().min(1).max(100000).default(250),
  bumpProductId: z.string().trim().nullable().optional(),
  bumpDiscountPrice: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0, "Stok tidak boleh negatif"),
  category: z.string().trim().min(1).max(50).default("Umum"),
  imageUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine((v) => isSafeAssetUrl(v), "Format URL gambar produk tidak valid atau tidak aman"),
  badge: z.string().trim().max(30).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    where: { storeId: ctx.store.id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse({
      ...body,
      costPrice: Number(body.costPrice ?? 0),
      price: Number(body.price),
      compareAtPrice:
        body.compareAtPrice !== undefined && body.compareAtPrice !== "" && body.compareAtPrice !== null
          ? Number(body.compareAtPrice)
          : null,
      weightGrams: Number(body.weightGrams ?? 250),
      bumpProductId: body.bumpProductId || null,
      bumpDiscountPrice:
        body.bumpDiscountPrice !== undefined && body.bumpDiscountPrice !== "" && body.bumpDiscountPrice !== null
          ? Number(body.bumpDiscountPrice)
          : null,
      stock: Number(body.stock),
      sortOrder: Number(body.sortOrder ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid" },
        { status: 400 }
      );
    }

    const limits = resolveStorePlanLimits({
      plan: ctx.store.plan,
      themeConfig: ctx.store.themeConfig,
    });
    if (limits.maxProducts !== null) {
      const currentProductCount = await prisma.product.count({
        where: { storeId: ctx.store.id },
      });
      if (currentProductCount >= limits.maxProducts) {
        return NextResponse.json(
          {
            error: `Batas maksimal ${limits.maxProducts} produk untuk paket ${limits.tier.toUpperCase()} telah tercapai. Upgrade ke Business/Enterprise untuk produk Unlimited.`,
          },
          { status: 403 }
        );
      }
    }

    const d = parsed.data;
    // Validate bumpProductId belongs to the same store (prevent cross-tenant IDOR)
    if (d.bumpProductId) {
      const bumpOwned = await prisma.product.findFirst({
        where: { id: d.bumpProductId, storeId: ctx.store.id },
        select: { id: true },
      });
      if (!bumpOwned) {
        return NextResponse.json(
          { error: "Produk Order Bump tidak ditemukan di toko Anda" },
          { status: 400 }
        );
      }
    }

    const slug = await generateUniqueProductSlug(ctx.store.id, d.name);

    const product = await prisma.product.create({
      data: {
        storeId: ctx.store.id,
        name: d.name,
        slug,
        description: d.description || null,
        sku: d.sku || null,
        barcode: d.barcode || null,
        rackLocation: d.rackLocation || null,
        costPrice: d.costPrice,
        price: d.price,
        compareAtPrice: d.compareAtPrice ?? null,
        weightGrams: d.weightGrams,
        bumpProductId: d.bumpProductId || null,
        bumpDiscountPrice: d.bumpDiscountPrice ?? null,
        stock: d.stock,
        category: d.category,
        imageUrl: d.imageUrl || null,
        badge: d.badge || null,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      },
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${ctx.store.slug}`);

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Product POST error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan produk" },
      { status: 500 }
    );
  }
}

