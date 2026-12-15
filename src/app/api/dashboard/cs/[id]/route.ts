import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const patchCsSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  whatsappNumber: z.string().trim().min(8).max(25).optional(),
  isActive: z.boolean().optional(),
  weight: z.number().int().min(1).max(10).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.csAgent.findFirst({
    where: { id, storeId: ctx.store.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "CS tidak ditemukan" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchCsSchema.safeParse({
    ...body,
    ...(body.weight !== undefined ? { weight: Number(body.weight) } : {}),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  const agent = await prisma.csAgent.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.whatsappNumber !== undefined
        ? { whatsappNumber: parsed.data.whatsappNumber.replace(/[^\d+]/g, "") }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.weight !== undefined ? { weight: parsed.data.weight } : {}),
    },
  });

  return NextResponse.json({ agent });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.csAgent.findFirst({
    where: { id, storeId: ctx.store.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "CS tidak ditemukan" }, { status: 404 });
  }

  await prisma.csAgent.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}

