import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/format";
import {
  createGatewayPayment,
  resolveStorePaymentPreferences,
} from "@/lib/integrations/payment-gateway";
import { dispatchOrderCreatedAutomations } from "@/lib/integrations";
import { resolveStorePlanLimits } from "@/lib/plan-limits";
import {
  DEFAULT_SHIPPING_CONFIG,
  type StoreShippingConfig,
} from "@/lib/integrations/shipping-gateway";
import {
  evaluateStoreCoupon,
  extractCouponsFromThemeConfig,
} from "@/lib/coupons";
import { extractAbTests } from "@/lib/ab-testing";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const checkoutSchema = z.object({
  storeSlug: z.string().trim().min(1),
  customerName: z.string().trim().min(2, "Nama pembeli wajib diisi").max(100),
  customerEmail: z
    .string()
    .trim()
    .email("Email tidak valid")
    .optional()
    .or(z.literal("")),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Nomor HP/WhatsApp wajib diisi")
    .max(30),
  destinationCity: z.string().trim().max(80).optional(),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Alamat pengiriman wajib diisi")
    .max(500),
  notes: z.string().trim().max(300).optional(),
  courier: z.string().trim().max(60).optional(),
  shippingService: z.string().trim().max(40).optional(),
  shippingCost: z.number().int().min(0).max(5000000).optional().default(0),
  codFee: z.number().int().min(0).max(1000000).optional().default(0),
  paymentMethod: z.enum(["QRIS", "TRANSFER", "COD"]),
  bumpFromProductId: z.string().optional(),
  couponCode: z.string().trim().max(32).optional(),
  referralCode: z.string().trim().max(32).optional(),
  abTestId: z.string().trim().max(64).optional(),
  abVariant: z.enum(["A", "B"]).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, "Keranjang belanja kosong"),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `orders-create:${ip}`,
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSeconds,
        "Terlalu banyak percobaan checkout dalam waktu singkat. Coba lagi sebentar lagi."
      );
    }

    const body = await req.json();
    const parsed = checkoutSchema.safeParse({
      ...body,
      shippingCost: Number(body.shippingCost ?? 0),
      codFee: Number(body.codFee ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data checkout tidak valid" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Deduplicate item quantities by productId
    const qtyByProduct = new Map<string, number>();
    for (const item of input.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const store = await tx.store.findUnique({
        where: { slug: input.storeSlug },
        select: {
          id: true,
          name: true,
          slug: true,
          whatsappNumber: true,
          metaPixelId: true,
          tiktokPixelId: true,
          plan: true,
          paymentGatewayConfig: true,
          codConfig: true,
          shippingConfig: true,
          themeConfig: true,
          isActive: true,
          isPublished: true,
          isStorefrontPublic: true,
        },
      });

      if (!store) {
        throw new Error("STORE_NOT_FOUND");
      }
      if (!store.isActive || !store.isPublished || !store.isStorefrontPublic) {
        throw new Error("STORE_INACTIVE");
      }

      // Enforce merchant payment channel preferences
      const payPrefs = resolveStorePaymentPreferences(
        store.paymentGatewayConfig,
        store.codConfig
      );
      if (input.paymentMethod === "COD" && !payPrefs.enableCod) {
        throw new Error("PAYMENT_METHOD_DISABLED:COD");
      }
      if (
        input.paymentMethod === "QRIS" &&
        !payPrefs.enableQris &&
        !payPrefs.enableEwallet
      ) {
        throw new Error("PAYMENT_METHOD_DISABLED:QRIS");
      }
      if (input.paymentMethod === "TRANSFER" && !payPrefs.enableVa) {
        throw new Error("PAYMENT_METHOD_DISABLED:TRANSFER");
      }

      // Enforce monthly order quota per active plan tier
      const planLimits = resolveStorePlanLimits({
        plan: store.plan,
        themeConfig: store.themeConfig,
      });
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const monthlyOrderCount = await tx.order.count({
        where: {
          storeId: store.id,
          createdAt: { gte: startOfMonth },
        },
      });
      if (monthlyOrderCount >= planLimits.maxMonthlyOrders) {
        throw new Error("MONTHLY_QUOTA_REACHED");
      }

      const productIds = Array.from(qtyByProduct.keys());
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          storeId: store.id,
          isActive: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new Error("PRODUCT_UNAVAILABLE");
      }

      // Optional Order Bump special discount validation (server-side authoritative)
      let bumpTargetId: string | null = null;
      let bumpSpecialPrice: number | null = null;
      if (input.bumpFromProductId) {
        const mainProd = products.find((p) => p.id === input.bumpFromProductId);
        if (mainProd?.bumpProductId && mainProd.bumpDiscountPrice) {
          bumpTargetId = mainProd.bumpProductId;
          bumpSpecialPrice = mainProd.bumpDiscountPrice;
        }
      }

      let subtotalAmount = 0;
      const orderItemsData: {
        productId: string;
        quantity: number;
        priceAtPurchase: number;
      }[] = [];

      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        const decremented = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: qty },
          },
          data: {
            stock: { decrement: qty },
          },
        });

        if (decremented.count === 0) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }

        const unitPrice =
          bumpTargetId === product.id &&
          bumpSpecialPrice !== null &&
          bumpSpecialPrice < product.price
            ? bumpSpecialPrice
            : product.price;

        subtotalAmount += unitPrice * qty;
        orderItemsData.push({
          productId: product.id,
          quantity: qty,
          priceAtPurchase: unitPrice,
        });
      }

      // Server-authoritative Coupon validation & atomic usage increment
      let discountAmount = 0;
      if (input.couponCode) {
        const coupons = extractCouponsFromThemeConfig(store.themeConfig);
        const evalRes = evaluateStoreCoupon({
          coupons,
          code: input.couponCode,
          subtotal: subtotalAmount,
        });
        if (!evalRes.valid) {
          throw new Error(`COUPON_INVALID:${evalRes.reason}`);
        }
        discountAmount = evalRes.discountAmount;
        const nextCoupons = coupons.map((c) =>
          c.id === evalRes.coupon.id ? { ...c, usedCount: c.usedCount + 1 } : c
        );
        const existingTheme =
          store.themeConfig && typeof store.themeConfig === "object"
            ? (store.themeConfig as Record<string, unknown>)
            : {};
        await tx.store.update({
          where: { id: store.id },
          data: {
            themeConfig: JSON.parse(
              JSON.stringify({ ...existingTheme, coupons: nextCoupons })
            ),
          },
        });
      }

      // Server-authoritative COD fee calculation (never trust client-submitted codFee)
      const shippingCfg =
        (store.shippingConfig as Partial<StoreShippingConfig> | null) ?? {};
      const codFeePercent =
        shippingCfg.codFeePercent ?? DEFAULT_SHIPPING_CONFIG.codFeePercent;
      const discountedSubtotal = Math.max(0, subtotalAmount - discountAmount);
      const shippingCost = Math.max(0, input.shippingCost);
      const codFee =
        input.paymentMethod === "COD"
          ? Math.round((discountedSubtotal * codFeePercent) / 100)
          : 0;
      const totalAmount = discountedSubtotal + shippingCost + codFee;

      // CS Rotator: select active CS agent with lowest load ratio (assignedCount / weight)
      let assignedCs: { id: string; name: string; whatsappNumber: string } | null =
        null;
      const activeAgents = await tx.csAgent.findMany({
        where: { storeId: store.id, isActive: true },
        orderBy: [{ assignedCount: "asc" }, { createdAt: "asc" }],
      });

      if (activeAgents.length > 0) {
        activeAgents.sort(
          (a, b) =>
            a.assignedCount / Math.max(1, a.weight) -
            b.assignedCount / Math.max(1, b.weight)
        );
        const picked = activeAgents[0];
        await tx.csAgent.update({
          where: { id: picked.id },
          data: { assignedCount: { increment: 1 } },
        });
        assignedCs = {
          id: picked.id,
          name: picked.name,
          whatsappNumber: picked.whatsappNumber,
        };
      }

      const cleanRef = input.referralCode
        ? input.referralCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "")
        : "";
      const finalNotes = [
        input.notes || "",
        cleanRef ? `[REF:${cleanRef}]` : "",
      ]
        .filter(Boolean)
        .join(" ")
        .trim();

      const order = await tx.order.create({
        data: {
          orderCode: generateOrderCode(),
          storeId: store.id,
          channel: "ONLINE",
          customerName: input.customerName,
          customerEmail: input.customerEmail
            ? input.customerEmail.toLowerCase()
            : null,
          customerPhone: input.customerPhone,
          destinationCity: input.destinationCity || null,
          shippingAddress: input.shippingAddress,
          notes: finalNotes || null,
          courier: input.courier || null,
          shippingService: input.shippingService || null,
          subtotalAmount,
          discountAmount,
          shippingCost,
          codFee,
          totalAmount,
          csAgentId: assignedCs?.id ?? null,
          paymentMethod: input.paymentMethod as PaymentMethod,
          paymentStatus: "UNPAID",
          status: "PENDING_PAYMENT",
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { name: true },
              },
            },
          },
        },
      });

      // Optional A/B Testing Conversion Attribution
      if (input.abTestId && input.abVariant) {
        const currentStore = await tx.store.findUnique({
          where: { id: store.id },
          select: { themeConfig: true },
        });
        const tests = extractAbTests(currentStore?.themeConfig);
        let matched = false;
        const nextTests = tests.map((t) => {
          if (t.id !== input.abTestId) return t;
          matched = true;
          if (input.abVariant === "A") {
            return {
              ...t,
              variantA: {
                ...t.variantA,
                conversions: t.variantA.conversions + 1,
                revenue: t.variantA.revenue + totalAmount,
              },
            };
          }
          return {
            ...t,
            variantB: {
              ...t.variantB,
              conversions: t.variantB.conversions + 1,
              revenue: t.variantB.revenue + totalAmount,
            },
          };
        });
        if (matched) {
          const existingTheme =
            currentStore?.themeConfig &&
            typeof currentStore.themeConfig === "object"
              ? (currentStore.themeConfig as Record<string, unknown>)
              : {};
          await tx.store.update({
            where: { id: store.id },
            data: {
              themeConfig: JSON.parse(
                JSON.stringify({ ...existingTheme, abTests: nextTests })
              ),
            },
          });
        }
      }

      return { store, order, assignedCs };
    });

    // Server-controlled Third-Party Payment Gateway Invoice (all API keys & provider strictly in server .env)
    let finalOrder = txResult.order;
    const serverProvider = (
      process.env.PAYMENT_GATEWAY_PROVIDER || ""
    ).toUpperCase();
    const isServerSandbox = process.env.PAYMENT_GATEWAY_SANDBOX !== "false";

    if (
      input.paymentMethod !== "COD" &&
      (serverProvider === "MIDTRANS" ||
        serverProvider === "XENDIT" ||
        serverProvider === "TRIPAY")
    ) {
      const gwRes = await createGatewayPayment({
        provider: serverProvider,
        isSandbox: isServerSandbox,
        orderCode: txResult.order.orderCode,
        amount: txResult.order.totalAmount,
        customerName: txResult.order.customerName,
        customerEmail: txResult.order.customerEmail,
        customerPhone: txResult.order.customerPhone,
      });

      if (gwRes.paymentUrl || gwRes.paymentReference) {
        finalOrder = await prisma.order.update({
          where: { id: txResult.order.id },
          data: {
            paymentProvider: gwRes.provider,
            paymentReference: gwRes.paymentReference,
            paymentUrl: gwRes.paymentUrl,
          },
          include: {
            items: {
              include: {
                product: { select: { name: true } },
              },
            },
          },
        });
      }
    }

    revalidatePath(`/s/${input.storeSlug}`);
    revalidateTag("showcase", "max");

    // Non-blocking server-side automations (WhatsApp/SMS, Email, Meta/TikTok CAPI, CRM)
    // Only executes when corresponding server-side API keys are set in .env
    void dispatchOrderCreatedAutomations({
      storeSlug: txResult.store.slug,
      storeName: txResult.store.name,
      orderCode: finalOrder.orderCode,
      totalAmount: finalOrder.totalAmount,
      paymentMethod: finalOrder.paymentMethod,
      customerName: finalOrder.customerName,
      customerEmail: finalOrder.customerEmail,
      customerPhone: finalOrder.customerPhone,
      metaPixelId: txResult.store.metaPixelId,
      tiktokPixelId: txResult.store.tiktokPixelId,
      themeConfig: txResult.store.themeConfig,
    }).catch((err) => {
      console.error("[orders] Server automation error:", err);
    });

    return NextResponse.json(
      {
        order: finalOrder,
        assignedCs: txResult.assignedCs,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "STORE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      );
    }
    if (message === "STORE_INACTIVE") {
      return NextResponse.json(
        { error: "Toko sedang tidak menerima pesanan" },
        { status: 400 }
      );
    }
    if (message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Sebagian produk sudah tidak tersedia" },
        { status: 400 }
      );
    }
    if (message.startsWith("OUT_OF_STOCK:")) {
      const prodName = message.split(":")[1] || "produk";
      return NextResponse.json(
        { error: `Stok tidak mencukupi untuk ${prodName}` },
        { status: 400 }
      );
    }
    if (message.startsWith("COUPON_INVALID:")) {
      const reason = message.slice("COUPON_INVALID:".length);
      return NextResponse.json(
        { error: reason || "Kode kupon tidak valid" },
        { status: 400 }
      );
    }
    if (message.startsWith("PAYMENT_METHOD_DISABLED:")) {
      const pm = message.split(":")[1] || "pembayaran";
      return NextResponse.json(
        {
          error: `Metode pembayaran ${pm} sedang dinonaktifkan oleh toko ini.`,
        },
        { status: 400 }
      );
    }
    if (message === "MONTHLY_QUOTA_REACHED") {
      return NextResponse.json(
        {
          error:
            "Kuota order bulanan toko ini telah mencapai batas paket aktif. Hubungi pemilik toko.",
        },
        { status: 429 }
      );
    }

    console.error("Order create error:", err);
    return NextResponse.json(
      { error: "Gagal memproses pesanan" },
      { status: 500 }
    );
  }
}
