import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.posDevice.findFirst({
    where: { id, storeId: ctx.store.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Perangkat tidak ditemukan" },
      { status: 404 }
    );
  }

  await prisma.posDevice.update({
    where: { id: existing.id },
    data: { isRevoked: true },
  });

  return NextResponse.json({ ok: true });
}

