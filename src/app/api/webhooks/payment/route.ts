import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyMidtransSignature } from "@/lib/integrations/payment-gateway";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1. Midtrans Webhook Format
    if (body.order_id && body.transaction_status) {
      if (process.env.MIDTRANS_SERVER_KEY) {
        const valid = verifyMidtransSignature({
          orderId: String(body.order_id),
          statusCode: String(body.status_code ?? ""),
          grossAmount: String(body.gross_amount ?? ""),
          signatureKey: String(body.signature_key ?? ""),
        });
        if (!valid) {
          return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
        }
      }

      const orderCode = String(body.order_id);
      const txStatus = String(body.transaction_status);
      const isPaid = txStatus === "settlement" || txStatus === "capture";
      const isExpired = txStatus === "expire" || txStatus === "cancel" || txStatus === "deny";

      const order = await prisma.order.findUnique({
        where: { orderCode },
        include: { store: { select: { slug: true } } },
      });
      if (!order) {
        return NextResponse.json({ ok: true, ignored: true });
      }

      if (isPaid) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            status: order.status === "PENDING_PAYMENT" ? "CONFIRMED" : order.status,
            paidAt: order.paidAt ?? new Date(),
          },
        });
      } else if (isExpired) {
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "EXPIRED" },
        });
      }

      revalidatePath(`/s/${order.store.slug}`);
      revalidateTag("showcase", "max");
      return NextResponse.json({ ok: true, provider: "MIDTRANS" });
    }

    // 2. Xendit Invoice Webhook Format
    if (body.external_id && body.status) {
      const callbackToken = req.headers.get("x-callback-token");
      if (
        process.env.XENDIT_WEBHOOK_TOKEN &&
        callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN
      ) {
        return NextResponse.json({ error: "Invalid callback token" }, { status: 403 });
      }

      const orderCode = String(body.external_id);
      const status = String(body.status).toUpperCase();
      const order = await prisma.order.findUnique({
        where: { orderCode },
        include: { store: { select: { slug: true } } },
      });

      if (!order) {
        return NextResponse.json({ ok: true, ignored: true });
      }

      if (status === "PAID" || status === "SETTLED") {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            status: order.status === "PENDING_PAYMENT" ? "CONFIRMED" : order.status,
            paidAt: order.paidAt ?? new Date(),
          },
        });
      } else if (status === "EXPIRED") {
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "EXPIRED" },
        });
      }

      revalidatePath(`/s/${order.store.slug}`);
      revalidateTag("showcase", "max");
      return NextResponse.json({ ok: true, provider: "XENDIT" });
    }

    return NextResponse.json({ error: "Format webhook tidak dikenali" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/webhooks/payment error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}

