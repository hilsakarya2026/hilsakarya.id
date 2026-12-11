import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";

const patchUserSchema = z.object({
  role: z.enum(["ADMIN", "MERCHANT", "STAFF"]),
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
    if (id === session.user.id) {
      return NextResponse.json(
        { error: "Tidak dapat mengubah role akun Anda sendiri." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Role tidak valid" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: { id: true, role: true },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("MasterAdmin User PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui role pengguna" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireMasterAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    if (id === session.user.id) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun Admin yang sedang Anda gunakan." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        store: { select: { id: true, slug: true } },
      },
    });

    if (!target) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (target.store) {
        // Delete orders first (cascades OrderItem) so Product delete is never blocked by Restrict FK
        await tx.order.deleteMany({ where: { storeId: target.store.id } });
        // Detach any staff assigned to this store
        await tx.user.updateMany({
          where: { staffStoreId: target.store.id },
          data: { staffStoreId: null },
        });
        await tx.store.delete({ where: { id: target.store.id } });
      }
      await tx.user.delete({ where: { id: target.id } });
    });

    revalidateTag("showcase", "max");
    revalidatePath("/");
    revalidatePath("/master-admin/users");
    revalidatePath("/master-admin/stores");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("MasterAdmin User DELETE error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus akun pengguna." },
      { status: 500 }
    );
  }
}
