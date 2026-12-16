import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserRole, WorkspaceMode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";
import { getPlanBySlug } from "@/lib/plans";
import { createGatewayPayment } from "@/lib/integrations/payment-gateway";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const SERVER_COUPONS: Record<string, number> = {
  HILSA10: 10,
  UMKM20: 20,
};

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama pemilik minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter").max(100),
  whatsappNumber: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((v) =>
      v && v.length >= 8 ? v.replace(/[^\d+]/g, "") : undefined
    ),
  city: z.string().trim().max(80).optional(),
  category: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v && v.length >= 2 ? v : "Umum")),
  storeName: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length >= 2 ? v : undefined)),
  workspaceMode: z.enum(["STOREFRONT", "POS", "HYBRID"]).default("HYBRID"),
  planTier: z.enum(["personal", "business", "enterprise"]).optional(),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]).optional().default("MONTHLY"),
  subscriptionPaymentMethod: z
    .enum(["CREDIT_CARD", "BCA_VA", "BNI_VA", "QRIS", "GOPAY"])
    .optional(),
  couponCode: z.string().trim().max(32).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `auth-register:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSeconds,
        "Terlalu banyak percobaan pendaftaran dari jaringan ini. Silakan coba lagi nanti."
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        phone: parsed.data.whatsappNumber ?? null,
        passwordHash,
        role: UserRole.MERCHANT,
      },
    });

    const store = await provisionDefaultStoreForUser({
      id: user.id,
      name: parsed.data.storeName || user.name,
      email: user.email,
      role: user.role,
      workspaceMode: parsed.data.workspaceMode as WorkspaceMode,
      whatsappNumber: parsed.data.whatsappNumber,
      category: parsed.data.category,
    });

    // Authoritative server-side subscription invoice calculation + optional live gateway
    const planDef = getPlanBySlug(parsed.data.planTier);
    const isYearly = parsed.data.billingCycle === "YEARLY";
    const baseAmount = isYearly
      ? planDef.yearlyPromoPrice
      : planDef.monthlyPrice;
    const couponPct = parsed.data.couponCode
      ? SERVER_COUPONS[parsed.data.couponCode.toUpperCase()] ?? 0
      : 0;
    const totalAmount = Math.max(
      0,
      baseAmount - Math.round((baseAmount * couponPct) / 100)
    );
    const invoiceCode = `SUB-${Date.now().toString(36).toUpperCase()}`;

    if (store) {
      const existingTheme =
        store.themeConfig && typeof store.themeConfig === "object"
          ? (store.themeConfig as Record<string, unknown>)
          : {};
      await prisma.store.update({
        where: { id: store.id },
        data: {
          ...(parsed.data.city ? { originCity: parsed.data.city } : {}),
          // SECURITY: Never grant unpaid Business/Enterprise tiers automatically on signup.
          // Active tier starts on "personal" until payment webhook settles or Master Admin activates.
          themeConfig: JSON.parse(
            JSON.stringify({
              ...existingTheme,
              subscriptionTier: "personal",
              requestedPlanTier: planDef.slug,
              subscriptionStatus: "PENDING_PAYMENT",
              subscriptionCycle: parsed.data.billingCycle ?? "MONTHLY",
              subscriptionPaymentMethod:
                parsed.data.subscriptionPaymentMethod ?? "QRIS",
              pendingSubscriptionInvoice: {
                invoiceCode,
                requestedTier: planDef.slug,
                billingCycle: parsed.data.billingCycle ?? "MONTHLY",
                totalAmount,
                createdAt: new Date().toISOString(),
              },
            })
          ),
        },
      });
    }

    let paymentUrl: string | null = null;
    const serverProvider = (
      process.env.PAYMENT_GATEWAY_PROVIDER || ""
    ).toUpperCase();
    const isServerSandbox = process.env.PAYMENT_GATEWAY_SANDBOX !== "false";

    if (
      totalAmount > 0 &&
      (serverProvider === "MIDTRANS" ||
        serverProvider === "XENDIT" ||
        serverProvider === "TRIPAY")
    ) {
      const gw = await createGatewayPayment({
        provider: serverProvider,
        isSandbox: isServerSandbox,
        orderCode: invoiceCode,
        amount: totalAmount,
        customerName: user.name || parsed.data.name,
        customerEmail: user.email,
        customerPhone: parsed.data.whatsappNumber,
      });
      paymentUrl = gw.paymentUrl;
    }

    revalidateTag("showcase", "max");

    return NextResponse.json(
      {
        message: "Akun dan workspace berhasil dibuat",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        store: store
          ? {
              id: store.id,
              slug: store.slug,
              name: store.name,
              workspaceMode: store.workspaceMode,
            }
          : null,
        subscription: {
          invoiceCode,
          plan: planDef.slug,
          billingCycle: parsed.data.billingCycle,
          paymentMethod: parsed.data.subscriptionPaymentMethod ?? "QRIS",
          totalAmount,
          paymentUrl,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
