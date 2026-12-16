import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import {
  extractCouponsFromThemeConfig,
  type StoreCoupon,
} from "@/lib/coupons";

const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Kode kupon minimal 3 karakter")
    .max(24)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, - atau _"),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1, "Nilai diskon harus lebih dari 0"),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
});

const toggleCouponSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const coupons = extractCouponsFromThemeConfig(ctx.store.themeConfig);
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createCouponSchema.safeParse({
      ...body,
      maxUses:
        body.maxUses === "" || body.maxUses === null || body.maxUses === undefined
          ? null
          : Number(body.maxUses),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kupon tidak valid" },
        { status: 400 }
      );
    }

    if (parsed.data.type === "PERCENT" && parsed.data.value > 100) {
      return NextResponse.json(
        { error: "Diskon persentase maksimal 100%" },
        { status: 400 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    const coupons = extractCouponsFromThemeConfig(ctx.store.themeConfig);
    if (coupons.some((c) => c.code === code)) {
      return NextResponse.json(
        { error: `Kode kupon ${code} sudah ada` },
        { status: 409 }
      );
    }

    const newCoupon: StoreCoupon = {
      id: crypto.randomUUID(),
      code,
      type: parsed.data.type,
      value: parsed.data.value,
      minSubtotal: parsed.data.minSubtotal,
      maxUses: parsed.data.maxUses ?? null,
      usedCount: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    const nextCoupons = [newCoupon, ...coupons];

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, coupons: nextCoupons })
        ),
      },
    });

    return NextResponse.json({ coupon: newCoupon, coupons: nextCoupons }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/coupons error:", err);
    return NextResponse.json(
      { error: "Gagal membuat kupon" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = toggleCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const coupons = extractCouponsFromThemeConfig(ctx.store.themeConfig);
    const nextCoupons = coupons.map((c) =>
      c.id === parsed.data.id ? { ...c, isActive: parsed.data.isActive } : c
    );

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, coupons: nextCoupons })
        ),
      },
    });

    return NextResponse.json({ coupons: nextCoupons });
  } catch (err) {
    console.error("PATCH /api/dashboard/coupons error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah status kupon" },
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
    return NextResponse.json({ error: "ID kupon wajib diisi" }, { status: 400 });
  }

  const coupons = extractCouponsFromThemeConfig(ctx.store.themeConfig);
  const nextCoupons = coupons.filter((c) => c.id !== id);
  const existingTheme =
    ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
      ? (ctx.store.themeConfig as Record<string, unknown>)
      : {};

  await prisma.store.update({
    where: { id: ctx.store.id },
    data: {
      themeConfig: JSON.parse(
        JSON.stringify({ ...existingTheme, coupons: nextCoupons })
      ),
    },
  });

  return NextResponse.json({ ok: true, coupons: nextCoupons });
}

