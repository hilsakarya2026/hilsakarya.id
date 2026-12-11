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

    const updated = await prisma.store.update({
      where: { id },
      data: parsed.data,
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath(`/s/${updated.slug}`);

    return NextResponse.json({ store: updated });
  } catch (err) {
    console.error("MasterAdmin Store PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status toko" },
      { status: 500 }
    );
  }
}

