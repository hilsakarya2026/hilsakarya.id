import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendAutomatedMessage } from "@/lib/integrations/messaging-gateway";

// SERVER-ONLY: Live courier tracking webhook (Biteship / logistics partner).
// Requires BITESHIP_WEBHOOK_SECRET in server .env to prevent forged status updates.
export async function POST(req: Request) {
  try {
    const secret = process.env.BITESHIP_WEBHOOK_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Shipping webhook belum dikonfigurasi di server" },
        { status: 503 }
      );
    }

    const headerSecret =
      req.headers.get("x-biteship-signature") ||
      req.headers.get("x-webhook-secret");
    if (headerSecret !== secret) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const body = await req.json();
    const waybill = String(body.courier_waybill_id || body.waybill_id || "").trim();
    const orderCode = String(body.order_note || body.order_code || "").trim();
    const status = String(body.status || "").toLowerCase();

    if (!waybill && !orderCode) {
      return NextResponse.json({ error: "Resi / kode order kosong" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: waybill
        ? { trackingNumber: waybill }
        : { orderCode },
      include: {
        items: true,
        store: { select: { slug: true, name: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (status === "delivered") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "COMPLETED",
          paymentStatus: "PAID",
          deliveredAt: order.deliveredAt ?? new Date(),
        },
      });
      if (order.customerPhone) {
        void sendAutomatedMessage({
          toPhone: order.customerPhone,
          message: `Halo ${order.customerName}, paket pesanan *${order.orderCode}* dari *${order.store.name}* telah diterima. Terima kasih sudah berbelanja!`,
        }).catch(() => {});
      }
    } else if (
      status === "returned" ||
      status === "rejected" ||
      status === "courier_not_found"
    ) {
      // Mark RTS and restore stock atomically once
      if (!order.isRts) {
        await prisma.$transaction(async (tx) => {
          const updated = await tx.order.updateMany({
            where: { id: order.id, isRts: false },
            data: {
              isRts: true,
              rtsReason: `Kurir: ${status}`,
            },
          });
          if (updated.count > 0 && order.status !== "CANCELLED") {
            for (const item of order.items) {
              await tx.product.update({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
              });
            }
          }
        });
      }
    } else if (status === "picked" || status === "dropping_off") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: order.status === "COMPLETED" ? "COMPLETED" : "SHIPPED",
          shippedAt: order.shippedAt ?? new Date(),
        },
      });
    }

    revalidatePath(`/s/${order.store.slug}`);
    revalidateTag("showcase", "max");
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    console.error("POST /api/webhooks/shipping error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}

