import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const updateCashierSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  pin: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "PIN harus 4 hingga 6 digit angka")
    .optional(),
  isActive: z.boolean().optional(),
  permissions: z
    .object({
      canStockOpname: z.boolean(),
      canPrintBarcode: z.boolean(),
      canManageShifts: z.boolean(),
    })
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.cashier.findFirst({
      where: { id, storeId: ctx.store.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Kasir tidak ditemukan" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateCashierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
    if (parsed.data.permissions !== undefined) {
      data.permissions = parsed.data.permissions;
    }
    if (parsed.data.pin) {
      data.pinHash = await bcrypt.hash(parsed.data.pin, 8);
    }

    const cashier = await prisma.cashier.update({
      where: { id: existing.id },
      data,
      select: {
        id: true,
        name: true,
        username: true,
        isActive: true,
        permissions: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ cashier });
  } catch (err) {
    console.error("PATCH /api/dashboard/cashiers/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data kasir" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.cashier.findFirst({
      where: { id, storeId: ctx.store.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Kasir tidak ditemukan" }, { status: 404 });
    }

    await prisma.cashier.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/dashboard/cashiers/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus akun kasir" },
      { status: 500 }
    );
  }
}

