import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractResellers, type StoreReseller } from "@/lib/resellers";
import { resolveStorePlanLimits } from "@/lib/plan-limits";

const createResellerSchema = z.object({
  name: z.string().trim().min(2, "Nama reseller minimal 2 karakter").max(80),
  phone: z.string().trim().min(8, "Nomor WhatsApp wajib diisi").max(24),
  code: z
    .string()
    .trim()
    .min(3, "Kode referral minimal 3 karakter")
    .max(24)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, - atau _"),
  commissionPercent: z.coerce.number().min(1).max(50).default(10),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    resellers: extractResellers(ctx.store.themeConfig),
  });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createResellerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data reseller tidak valid" },
        { status: 400 }
      );
    }

    const resellers = extractResellers(ctx.store.themeConfig);
    const limits = resolveStorePlanLimits({
      plan: ctx.store.plan,
      themeConfig: ctx.store.themeConfig,
    });
    if (limits.maxResellers !== null && resellers.length >= limits.maxResellers) {
      return NextResponse.json(
        {
          error: `Batas kuota reseller (${limits.maxResellers}) untuk paket ${limits.tier.toUpperCase()} telah tercapai. Upgrade paket untuk kapasitas lebih besar.`,
        },
        { status: 403 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    if (resellers.some((r) => r.code === code)) {
      return NextResponse.json(
        { error: `Kode referral ${code} sudah dipakai reseller lain` },
        { status: 409 }
      );
    }

    const created: StoreReseller = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      phone: parsed.data.phone,
      code,
      commissionPercent: parsed.data.commissionPercent,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const nextList = [created, ...resellers];
    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, resellers: nextList })
        ),
      },
    });

    return NextResponse.json({ reseller: created, resellers: nextList }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/resellers error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan reseller" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID wajib disertakan" }, { status: 400 });
  }

  const resellers = extractResellers(ctx.store.themeConfig);
  const nextList = resellers.filter((r) => r.id !== id);
  const existingTheme =
    ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
      ? (ctx.store.themeConfig as Record<string, unknown>)
      : {};

  await prisma.store.update({
    where: { id: ctx.store.id },
    data: {
      themeConfig: JSON.parse(
        JSON.stringify({ ...existingTheme, resellers: nextList })
      ),
    },
  });

  return NextResponse.json({ ok: true, resellers: nextList });
}

