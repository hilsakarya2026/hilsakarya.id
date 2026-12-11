import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { slugify } from "@/lib/slug";

const updateStoreSchema = z.object({
  name: z.string().trim().min(2, "Nama toko minimal 2 karakter").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug minimal 2 karakter")
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  bio: z.string().trim().max(400).nullable().optional(),
  logoUrl: z.string().trim().nullable().optional(),
  bannerUrl: z.string().trim().nullable().optional(),
  themeColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Format warna harus hex (#RRGGBB)"),
  layoutStyle: z.enum(["LINK_BIO_MOBILE", "RETAIL_GRID"]),
  whatsappNumber: z.string().trim().max(25).nullable().optional(),
  workspaceMode: z.enum(["STOREFRONT", "POS", "HYBRID"]).optional(),
  isPublished: z.boolean().optional(),
  isStorefrontPublic: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateStoreSchema.safeParse({
      ...body,
      slug: typeof body.slug === "string" ? slugify(body.slug) : "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data toko tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const conflict = await prisma.store.findUnique({
      where: { slug: d.slug },
      select: { id: true },
    });

    if (conflict && conflict.id !== ctx.store.id) {
      return NextResponse.json(
        { error: "Slug URL sudah digunakan toko lain. Pilih nama lain." },
        { status: 409 }
      );
    }

    const oldSlug = ctx.store.slug;
    const updated = await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        name: d.name,
        slug: d.slug,
        ...(d.bio !== undefined ? { bio: d.bio || null } : {}),
        ...(d.logoUrl !== undefined ? { logoUrl: d.logoUrl || null } : {}),
        ...(d.bannerUrl !== undefined
          ? { bannerUrl: d.bannerUrl || null }
          : {}),
        themeColor: d.themeColor,
        layoutStyle: d.layoutStyle,
        ...(d.whatsappNumber !== undefined
          ? { whatsappNumber: d.whatsappNumber || null }
          : {}),
        ...(d.workspaceMode !== undefined ? { workspaceMode: d.workspaceMode } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.isStorefrontPublic !== undefined
          ? { isStorefrontPublic: d.isStorefrontPublic }
          : {}),
      },
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${oldSlug}`);
    revalidatePath(`/s/${updated.slug}`);

    return NextResponse.json({ store: updated });
  } catch (err) {
    console.error("Dashboard Store PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan toko" },
      { status: 500 }
    );
  }
}

