import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  evaluateStoreCoupon,
  extractCouponsFromThemeConfig,
} from "@/lib/coupons";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const validateSchema = z.object({
  storeSlug: z.string().min(1),
  code: z.string().trim().min(1),
  subtotal: z.coerce.number().int().min(0),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `coupon-validate:${ip}`,
      limit: 25,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSeconds,
        "Terlalu banyak percobaan kode kupon. Silakan coba lagi sebentar lagi."
      );
    }

    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Kode kupon tidak valid" },
        { status: 400 }
      );
    }

    const store = await prisma.store.findUnique({
      where: { slug: parsed.data.storeSlug },
      select: { themeConfig: true, isActive: true },
    });

    if (!store || !store.isActive) {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      );
    }

    const coupons = extractCouponsFromThemeConfig(store.themeConfig);
    const evalRes = evaluateStoreCoupon({
      coupons,
      code: parsed.data.code,
      subtotal: parsed.data.subtotal,
    });

    if (!evalRes.valid) {
      return NextResponse.json({ error: evalRes.reason }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      code: evalRes.coupon.code,
      type: evalRes.coupon.type,
      value: evalRes.coupon.value,
      discountAmount: evalRes.discountAmount,
    });
  } catch (err) {
    console.error("POST /api/coupons/validate error:", err);
    return NextResponse.json(
      { error: "Gagal memvalidasi kupon" },
      { status: 500 }
    );
  }
}

