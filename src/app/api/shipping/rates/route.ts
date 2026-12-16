import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  calculateShippingRates,
  type StoreShippingConfig,
} from "@/lib/integrations/shipping-gateway";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const rateSchema = z.object({
  storeSlug: z.string().min(1),
  destinationCity: z.string().trim().min(2),
  destinationPostalCode: z.string().trim().max(12).optional(),
  weightGrams: z.number().int().min(1).max(100000).default(250),
  subtotalAmount: z.number().int().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `shipping-rates:${ip}`,
      limit: 40,
      windowMs: 5 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSeconds);
    }

    const body = await req.json();
    const parsed = rateSchema.safeParse({
      ...body,
      weightGrams: Number(body.weightGrams ?? 250),
      subtotalAmount: Number(body.subtotalAmount ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Masukkan kota tujuan yang valid" },
        { status: 400 }
      );
    }

    const store = await prisma.store.findUnique({
      where: { slug: parsed.data.storeSlug },
      select: {
        originCity: true,
        originPostalCode: true,
        shippingConfig: true,
        codConfig: true,
      },
    });

    if (!store) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    const shippingCfg =
      (store.shippingConfig as Partial<StoreShippingConfig> | null) ?? null;

    const rates = await calculateShippingRates({
      originCity: store.originCity,
      originPostalCode: store.originPostalCode,
      destinationCity: parsed.data.destinationCity,
      destinationPostalCode: parsed.data.destinationPostalCode,
      weightGrams: parsed.data.weightGrams,
      config: shippingCfg,
    });

    const codFeePercent = shippingCfg?.codFeePercent ?? 3;
    const codFee =
      parsed.data.subtotalAmount > 0
        ? Math.round((parsed.data.subtotalAmount * codFeePercent) / 100)
        : 0;

    return NextResponse.json({
      originCity: store.originCity || "Bogor",
      rates,
      codFeePercent,
      codFee,
    });
  } catch (err) {
    console.error("POST /api/shipping/rates error:", err);
    return NextResponse.json(
      { error: "Gagal menghitung ongkos kirim" },
      { status: 500 }
    );
  }
}

