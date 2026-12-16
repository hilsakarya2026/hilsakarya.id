import { NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";

const patchStoreSchema = z.object({
  isVerified: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  plan: z.enum(["FREE", "PRO"]).optional(),
  subscriptionTier: z.enum(["personal", "business", "enterprise"]).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireMasterAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchStoreSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const existing = await prisma.store.findUnique({
      where: { id },
      select: { id: true, slug: true, themeConfig: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    const { subscriptionTier, ...rest } = parsed.data;
    const updateData: Record<string, unknown> = { ...rest };

    if (subscriptionTier) {
      const existingTheme =
        existing.themeConfig && typeof existing.themeConfig === "object"
          ? (existing.themeConfig as Record<string, unknown>)
          : {};
      updateData.plan = subscriptionTier === "personal" ? "FREE" : "PRO";
      updateData.themeConfig = JSON.parse(
        JSON.stringify({ ...existingTheme, subscriptionTier })
      );
    } else if (parsed.data.plan) {
      const existingTheme =
        existing.themeConfig && typeof existing.themeConfig === "object"
          ? (existing.themeConfig as Record<string, unknown>)
          : {};
      updateData.themeConfig = JSON.parse(
        JSON.stringify({
          ...existingTheme,
          subscriptionTier: parsed.data.plan === "PRO" ? "business" : "personal",
        })
      );
    }

    const updated = await prisma.store.update({
      where: { id },
      data: updateData,
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${updated.slug}`);
    revalidatePath("/master-admin/stores");
    revalidatePath("/dashboard");

    return NextResponse.json({ store: updated });
  } catch (err) {
    console.error("MasterAdmin Store PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status toko" },
      { status: 500 }
    );
  }
}

