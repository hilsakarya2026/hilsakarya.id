import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `orders-track:${ip}`,
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  const { searchParams } = new URL(req.url);
  const code = (searchParams.get("code") ?? "").trim().toUpperCase();

  if (!code || code.length < 5) {
    return NextResponse.json(
      { error: "Masukkan kode pesanan yang valid (contoh: HK-2026...)." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderCode: code },
    select: {
      orderCode: true,
      channel: true,
      status: true,
      paymentMethod: true,
      totalAmount: true,
      courier: true,
      trackingNumber: true,
      createdAt: true,
      paidAt: true,
      shippedAt: true,
      deliveredAt: true,
      store: {
        select: {
          name: true,
          slug: true,
          whatsappNumber: true,
          themeColor: true,
        },
      },
      items: {
        select: {
          quantity: true,
          priceAtPurchase: true,
          product: { select: { name: true } },
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: `Pesanan dengan kode "${code}" tidak ditemukan.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      orderCode: order.orderCode,
      channel: order.channel,
      status: order.status,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      courier: order.courier,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt.toISOString(),
      paidAt: order.paidAt?.toISOString() ?? null,
      shippedAt: order.shippedAt?.toISOString() ?? null,
      deliveredAt: order.deliveredAt?.toISOString() ?? null,
      store: order.store,
      items: order.items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        priceAtPurchase: i.priceAtPurchase,
      })),
    },
  });
}

