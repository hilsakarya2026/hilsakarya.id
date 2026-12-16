import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  verifyMidtransSignature,
  verifyTripaySignature,
} from "@/lib/integrations/payment-gateway";
import { sendAutomatedMessage } from "@/lib/integrations/messaging-gateway";

async function handleOrderPaymentOutcome(params: {
  orderCode: string;
  isPaid: boolean;
  isExpired: boolean;
}) {
  const order = await prisma.order.findUnique({
    where: { orderCode: params.orderCode },
    include: {
      items: true,
      store: { select: { slug: true, name: true } },
    },
  });

  if (!order) return null;

  if (params.isPaid) {
    if (order.paymentStatus !== "PAID") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          status:
            order.status === "PENDING_PAYMENT" ? "CONFIRMED" : order.status,
          paidAt: order.paidAt ?? new Date(),
        },
      });

      if (order.customerPhone) {
        void sendAutomatedMessage({
          toPhone: order.customerPhone,
          message: `Pembayaran pesanan *${order.orderCode}* di *${order.store.name}* sebesar *Rp ${order.totalAmount.toLocaleString("id-ID")}* telah terverifikasi LUNAS. Pesanan Anda segera kami proses!`,
        }).catch(() => {});
      }
    }
  } else if (params.isExpired) {
    // Restore stock safely if order was still PENDING_PAYMENT and not yet cancelled
    if (order.status === "PENDING_PAYMENT") {
      await prisma.$transaction(async (tx) => {
        const updated = await tx.order.updateMany({
          where: { id: order.id, status: "PENDING_PAYMENT" },
          data: {
            paymentStatus: "EXPIRED",
            status: "CANCELLED",
          },
        });
        if (updated.count > 0) {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      });
    } else if (order.paymentStatus !== "PAID") {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "EXPIRED" },
      });
    }
  }

  revalidatePath(`/s/${order.store.slug}`);
  revalidateTag("showcase", "max");
  return order;
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const body = JSON.parse(rawBody) as Record<string, unknown>;

    // 1. Midtrans Webhook Format (Strict server-key verification required)
    if (body.order_id && body.transaction_status) {
      if (!process.env.MIDTRANS_SERVER_KEY) {
        return NextResponse.json(
          { error: "Midtrans webhook belum dikonfigurasi di server" },
          { status: 503 }
        );
      }

      const valid = verifyMidtransSignature({
        orderId: String(body.order_id),
        statusCode: String(body.status_code ?? ""),
        grossAmount: String(body.gross_amount ?? ""),
        signatureKey: String(body.signature_key ?? ""),
      });
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 403 }
        );
      }

      const txStatus = String(body.transaction_status);
      const isPaid = txStatus === "settlement" || txStatus === "capture";
      const isExpired =
        txStatus === "expire" || txStatus === "cancel" || txStatus === "deny";

      const order = await handleOrderPaymentOutcome({
        orderCode: String(body.order_id),
        isPaid,
        isExpired,
      });

      return NextResponse.json({
        ok: true,
        provider: "MIDTRANS",
        ignored: !order,
      });
    }

    // 2. Xendit Invoice Webhook Format (Strict callback token required)
    if (body.external_id && body.status) {
      if (!process.env.XENDIT_WEBHOOK_TOKEN) {
        return NextResponse.json(
          { error: "Xendit webhook belum dikonfigurasi di server" },
          { status: 503 }
        );
      }

      const callbackToken = req.headers.get("x-callback-token");
      if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
        return NextResponse.json(
          { error: "Invalid callback token" },
          { status: 403 }
        );
      }

      const status = String(body.status).toUpperCase();
      const order = await handleOrderPaymentOutcome({
        orderCode: String(body.external_id),
        isPaid: status === "PAID" || status === "SETTLED",
        isExpired: status === "EXPIRED",
      });

      return NextResponse.json({
        ok: true,
        provider: "XENDIT",
        ignored: !order,
      });
    }

    // 3. Tripay Webhook Format (Strict HMAC-SHA256 verification required)
    if (body.merchant_ref && body.status) {
      if (!process.env.TRIPAY_PRIVATE_KEY) {
        return NextResponse.json(
          { error: "Tripay webhook belum dikonfigurasi di server" },
          { status: 503 }
        );
      }

      const tripaySignature = req.headers.get("x-callback-signature") ?? "";
      const valid = verifyTripaySignature({
        rawBody,
        signatureHeader: tripaySignature,
      });
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid Tripay signature" },
          { status: 403 }
        );
      }

      const status = String(body.status).toUpperCase();
      const order = await handleOrderPaymentOutcome({
        orderCode: String(body.merchant_ref),
        isPaid: status === "PAID",
        isExpired: status === "EXPIRED" || status === "FAILED",
      });

      return NextResponse.json({
        ok: true,
        provider: "TRIPAY",
        ignored: !order,
      });
    }

    return NextResponse.json(
      { error: "Format webhook tidak dikenali" },
      { status: 400 }
    );
  } catch (err) {
    console.error("POST /api/webhooks/payment error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
