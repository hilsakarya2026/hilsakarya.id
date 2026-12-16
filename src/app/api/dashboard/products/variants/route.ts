import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractProductVariantsMap } from "@/lib/product-variants";

const variantPatchSchema = z.object({
  productId: z.string().min(1),
  groups: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        options: z.array(z.string().trim().min(1).max(40)).min(1).max(30),
      })
    )
    .max(6),
});

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = variantPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data varian tidak valid" },
        { status: 400 }
      );
    }

    const ownsProduct = await prisma.product.findFirst({
      where: { id: parsed.data.productId, storeId: ctx.store.id },
      select: { id: true, slug: true },
    });
    if (!ownsProduct) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const map = extractProductVariantsMap(ctx.store.themeConfig);
    if (parsed.data.groups.length === 0) {
      delete map[ownsProduct.id];
    } else {
      map[ownsProduct.id] = parsed.data.groups;
    }

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, productVariants: map })
        ),
      },
    });

    revalidatePath(`/p/${ctx.store.slug}/${ownsProduct.slug}`);
    revalidatePath(`/s/${ctx.store.slug}`);

    return NextResponse.json({ ok: true, variantsMap: map });
  } catch (err) {
    console.error("PATCH /api/dashboard/products/variants error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan varian produk" },
      { status: 500 }
    );
  }
}

