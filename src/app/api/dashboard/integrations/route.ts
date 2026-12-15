import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { DEFAULT_PAYMENT_GATEWAY_CONFIG } from "@/lib/integrations/payment-gateway";
import { DEFAULT_SHIPPING_CONFIG } from "@/lib/integrations/shipping-gateway";

// NOTE: All third-party API keys, server keys, webhook secrets, and sandbox/live flags
// are strictly managed server-side via environment variables (.env), NEVER exposed to or
// editable from the frontend.
const updateIntegrationsSchema = z.object({
  originCity: z.string().trim().max(80).nullable().optional(),
  originPostalCode: z.string().trim().max(12).nullable().optional(),
  metaPixelId: z.string().trim().max(40).nullable().optional(),
  tiktokPixelId: z.string().trim().max(40).nullable().optional(),
  gtmId: z.string().trim().max(40).nullable().optional(),
  paymentPreferences: z
    .object({
      enableQris: z.boolean(),
      enableVa: z.boolean(),
      enableEwallet: z.boolean(),
      enableCod: z.boolean(),
    })
    .optional(),
  shippingConfig: z
    .object({
      couriers: z.array(z.string().trim().min(1)).max(12),
      codFeePercent: z.number().min(0).max(20),
      defaultFlatShipping: z.number().int().min(0).max(500000),
    })
    .optional(),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const storedPay =
    (ctx.store.paymentGatewayConfig as Partial<typeof DEFAULT_PAYMENT_GATEWAY_CONFIG> | null) ??
    {};
  const storedShip =
    (ctx.store.shippingConfig as Partial<typeof DEFAULT_SHIPPING_CONFIG> | null) ??
    {};

  return NextResponse.json({
    originCity: ctx.store.originCity ?? "",
    originPostalCode: ctx.store.originPostalCode ?? "",
    metaPixelId: ctx.store.metaPixelId ?? "",
    tiktokPixelId: ctx.store.tiktokPixelId ?? "",
    gtmId: ctx.store.gtmId ?? "",
    paymentPreferences: {
      enableQris: storedPay.enableQris ?? true,
      enableVa: storedPay.enableVa ?? true,
      enableEwallet: storedPay.enableEwallet ?? true,
      enableCod: storedPay.enableCod ?? true,
    },
    shippingConfig: {
      couriers: storedShip.couriers ?? DEFAULT_SHIPPING_CONFIG.couriers,
      codFeePercent:
        storedShip.codFeePercent ?? DEFAULT_SHIPPING_CONFIG.codFeePercent,
      defaultFlatShipping:
        storedShip.defaultFlatShipping ??
        DEFAULT_SHIPPING_CONFIG.defaultFlatShipping,
    },
  });
}

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateIntegrationsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Konfigurasi tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const currentPay =
      (ctx.store.paymentGatewayConfig as Record<string, unknown> | null) ?? {};
    const currentShip =
      (ctx.store.shippingConfig as Record<string, unknown> | null) ?? {};

    const updated = await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        ...(d.originCity !== undefined ? { originCity: d.originCity || null } : {}),
        ...(d.originPostalCode !== undefined
          ? { originPostalCode: d.originPostalCode || null }
          : {}),
        ...(d.metaPixelId !== undefined
          ? { metaPixelId: d.metaPixelId || null }
          : {}),
        ...(d.tiktokPixelId !== undefined
          ? { tiktokPixelId: d.tiktokPixelId || null }
          : {}),
        ...(d.gtmId !== undefined ? { gtmId: d.gtmId || null } : {}),
        ...(d.paymentPreferences !== undefined
          ? {
              paymentGatewayConfig: {
                ...DEFAULT_PAYMENT_GATEWAY_CONFIG,
                ...currentPay,
                ...d.paymentPreferences,
              },
            }
          : {}),
        ...(d.shippingConfig !== undefined
          ? {
              shippingConfig: {
                ...DEFAULT_SHIPPING_CONFIG,
                ...currentShip,
                ...d.shippingConfig,
              },
            }
          : {}),
      },
      select: { id: true, slug: true },
    });

    revalidatePath(`/s/${updated.slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/dashboard/integrations error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan layanan" },
      { status: 500 }
    );
  }
}
