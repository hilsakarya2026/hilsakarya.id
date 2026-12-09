import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const expenseSchema = z.object({
  title: z.string().trim().min(2, "Judul pengeluaran wajib diisi").max(120),
  category: z.string().trim().min(2).max(60).default("Operasional"),
  amount: z.coerce.number().int().min(1, "Nominal harus lebih dari 0"),
  notes: z.string().trim().max(300).optional(),
  incurredAt: z.string().datetime().optional(),
});

export async function GET() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const authCtx = { store: ctx.store };

    const expenses = await prisma.expense.findMany({
      where: { storeId: authCtx.store.id },
      orderBy: { incurredAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ expenses });
  } catch (err) {
    console.error("GET /api/dashboard/expenses error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengeluaran" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const authCtx = { store: ctx.store };

    const body = await req.json();
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pengeluaran tidak valid" },
        { status: 400 }
      );
    }

    const expense = await prisma.expense.create({
      data: {
        storeId: authCtx.store.id,
        title: parsed.data.title,
        category: parsed.data.category,
        amount: parsed.data.amount,
        notes: parsed.data.notes || null,
        incurredAt: parsed.data.incurredAt
          ? new Date(parsed.data.incurredAt)
          : new Date(),
      },
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/expenses error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengeluaran" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const authCtx = { store: ctx.store };

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID wajib disertakan" }, { status: 400 });
    }

    const deleted = await prisma.expense.deleteMany({
      where: { id, storeId: authCtx.store.id },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "Data pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/dashboard/expenses error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus pengeluaran" },
      { status: 500 }
    );
  }
}
