import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { resolvePosStoreContext } from "@/lib/pos-device";

const openShiftSchema = z.object({
  openingCash: z.number().int().min(0),
  notes: z.string().trim().max(250).optional(),
});

const patchShiftSchema = z.object({
  shiftId: z.string().min(1),
  action: z.enum(["CASH_IN", "CASH_OUT", "CLOSE"]),
  amount: z.number().int().min(0).optional(),
  closingCash: z.number().int().min(0).optional(),
  notes: z.string().trim().max(300).optional(),
});

export async function GET() {
  const ctx = await resolvePosStoreContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shifts = await prisma.cashShift.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { openedAt: "desc" },
    take: 30,
    include: {
      cashier: { select: { name: true, email: true } },
      staffCashier: { select: { name: true, username: true } },
    },
  });

  return NextResponse.json({ shifts });
}

export async function POST(req: Request) {
  const ctx = await resolvePosStoreContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = openShiftSchema.safeParse({
      ...body,
      openingCash: Number(body.openingCash ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data shift tidak valid" },
        { status: 400 }
      );
    }

    const existingOpen = await prisma.cashShift.findFirst({
      where: { storeId: ctx.store.id, status: "OPEN" },
    });

    if (existingOpen) {
      return NextResponse.json(
        { error: "Masih ada shift kasir yang aktif. Tutup shift terlebih dahulu." },
        { status: 409 }
      );
    }

    const shift = await prisma.cashShift.create({
      data: {
        storeId: ctx.store.id,
        cashierId: ctx.sessionUserId ?? null,
        openingCash: parsed.data.openingCash,
        notes: parsed.data.notes || null,
        status: "OPEN",
      },
      include: {
        cashier: { select: { name: true, email: true } },
        staffCashier: { select: { name: true, username: true } },
      },
    });

    return NextResponse.json({ shift }, { status: 201 });
  } catch (err) {
    console.error("Shift POST error:", err);
    return NextResponse.json(
      { error: "Gagal membuka shift kasir" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const ctx = await resolvePosStoreContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = patchShiftSchema.safeParse({
      ...body,
      ...(body.amount !== undefined ? { amount: Number(body.amount) } : {}),
      ...(body.closingCash !== undefined
        ? { closingCash: Number(body.closingCash) }
        : {}),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const existing = await prisma.cashShift.findFirst({
      where: {
        id: parsed.data.shiftId,
        storeId: ctx.store.id,
        status: "OPEN",
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Shift aktif tidak ditemukan" },
        { status: 404 }
      );
    }

    if (parsed.data.action === "CASH_IN") {
      if (!parsed.data.amount || parsed.data.amount < 1) {
        return NextResponse.json(
          { error: "Nominal kas masuk harus lebih dari 0" },
          { status: 400 }
        );
      }
      const updated = await prisma.cashShift.update({
        where: { id: existing.id },
        data: { cashIn: { increment: parsed.data.amount } },
        include: { cashier: { select: { name: true, email: true } } },
      });
      return NextResponse.json({ shift: updated });
    }

    if (parsed.data.action === "CASH_OUT") {
      if (!parsed.data.amount || parsed.data.amount < 1) {
        return NextResponse.json(
          { error: "Nominal kas keluar harus lebih dari 0" },
          { status: 400 }
        );
      }
      const updated = await prisma.cashShift.update({
        where: { id: existing.id },
        data: { cashOut: { increment: parsed.data.amount } },
        include: { cashier: { select: { name: true, email: true } } },
      });
      return NextResponse.json({ shift: updated });
    }

    const expectedCash =
      existing.openingCash +
      existing.cashSales +
      existing.cashIn -
      existing.cashOut;
    const closingCash = parsed.data.closingCash ?? expectedCash;

    const closed = await prisma.cashShift.update({
      where: { id: existing.id },
      data: {
        status: "CLOSED",
        expectedCash,
        closingCash,
        difference: closingCash - expectedCash,
        notes: parsed.data.notes ?? existing.notes,
        closedAt: new Date(),
      },
      include: {
        cashier: { select: { name: true, email: true } },
        staffCashier: { select: { name: true, username: true } },
      },
    });

    return NextResponse.json({ shift: closed });
  } catch (err) {
    console.error("Shift PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui shift" },
      { status: 500 }
    );
  }
}

