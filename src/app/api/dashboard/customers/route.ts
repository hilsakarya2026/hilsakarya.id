import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const noteSchema = z.object({
  customerKey: z.string().trim().min(2).max(120),
  note: z.string().trim().max(500).default(""),
  reminderDate: z.string().trim().max(32).optional().default(""),
});

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = noteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data catatan customer tidak valid" },
        { status: 400 }
      );
    }

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};
    const existingNotes =
      existingTheme.customerNotes &&
      typeof existingTheme.customerNotes === "object"
        ? (existingTheme.customerNotes as Record<
            string,
            { note: string; reminderDate: string; updatedAt: string }
          >)
        : {};

    const nextNotes = {
      ...existingNotes,
      [parsed.data.customerKey]: {
        note: parsed.data.note,
        reminderDate: parsed.data.reminderDate,
        updatedAt: new Date().toISOString(),
      },
    };

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, customerNotes: nextNotes })
        ),
      },
    });

    return NextResponse.json({ ok: true, saved: nextNotes[parsed.data.customerKey] });
  } catch (err) {
    console.error("PATCH /api/dashboard/customers error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan catatan customer" },
      { status: 500 }
    );
  }
}

