import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";

const patchUserSchema = z.object({
  role: z.enum(["MASTER_ADMIN", "STORE_OWNER"]),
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

