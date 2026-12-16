import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractAbTests, type StoreAbTest } from "@/lib/ab-testing";

const createAbSchema = z.object({
  name: z.string().trim().min(2, "Nama eksperimen wajib diisi").max(80),
  productId: z.string().trim().nullable().optional(),
  trafficSplitA: z.coerce.number().int().min(10).max(90).default(50),
  variantAHeadline: z.string().trim().min(2).max(120),
  variantACta: z.string().trim().min(2).max(60).default("Pesan Sekarang"),
  variantABadge: z.string().trim().max(40).default("Promo Spesial"),
  variantBHeadline: z.string().trim().min(2).max(120),
  variantBCta: z.string().trim().min(2).max(60).default("Ambil Diskon Sekarang"),
  variantBBadge: z.string().trim().max(40).default("Penawaran Terbatas"),
});

const patchAbSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  trafficSplitA: z.coerce.number().int().min(10).max(90).optional(),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ abTests: extractAbTests(ctx.store.themeConfig) });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createAbSchema.safeParse({
      ...body,
      productId: body.productId || null,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data A/B test tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const newTest: StoreAbTest = {
      id: crypto.randomUUID(),
      name: d.name,
      productId: d.productId ?? null,
      trafficSplitA: d.trafficSplitA,
      isActive: true,
      variantA: {
        headline: d.variantAHeadline,
        ctaText: d.variantACta,
        badgeText: d.variantABadge,
        views: 0,
        conversions: 0,
        revenue: 0,
      },
      variantB: {
        headline: d.variantBHeadline,
        ctaText: d.variantBCta,
        badgeText: d.variantBBadge,
        views: 0,
        conversions: 0,
        revenue: 0,
      },
      createdAt: new Date().toISOString(),
    };

    const existing = extractAbTests(ctx.store.themeConfig);
    const nextTests = [newTest, ...existing];
    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, abTests: nextTests })
        ),
      },
    });

    return NextResponse.json({ abTest: newTest, abTests: nextTests }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/ab-testing error:", err);
    return NextResponse.json(
      { error: "Gagal membuat eksperimen A/B testing" },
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
    const parsed = patchAbSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const existing = extractAbTests(ctx.store.themeConfig);
    const nextTests = existing.map((t) =>
      t.id === parsed.data.id
        ? {
            ...t,
            ...(parsed.data.isActive !== undefined
              ? { isActive: parsed.data.isActive }
              : {}),
            ...(parsed.data.trafficSplitA !== undefined
              ? { trafficSplitA: parsed.data.trafficSplitA }
              : {}),
          }
        : t
    );

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, abTests: nextTests })
        ),
      },
    });

    return NextResponse.json({ abTests: nextTests });
  } catch (err) {
    console.error("PATCH /api/dashboard/ab-testing error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui A/B testing" },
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

  const existing = extractAbTests(ctx.store.themeConfig);
  const nextTests = existing.filter((t) => t.id !== id);
  const existingTheme =
    ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
      ? (ctx.store.themeConfig as Record<string, unknown>)
      : {};

  await prisma.store.update({
    where: { id: ctx.store.id },
    data: {
      themeConfig: JSON.parse(
        JSON.stringify({ ...existingTheme, abTests: nextTests })
      ),
    },
  });

  return NextResponse.json({ ok: true, abTests: nextTests });
}

