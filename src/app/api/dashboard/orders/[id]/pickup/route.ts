import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { sendAutomatedMessage } from "@/lib/integrations/messaging-gateway";

const pickupSchema = z.object({
  courier: z.string().trim().min(2).max(60).default("J&T Express"),
});

function mapCourierToBiteshipCode(name: string): string {
  const up = name.toUpperCase();
  if (up.includes("JNE")) return "jne";
  if (up.includes("J&T")) return "jnt";
  if (up.includes("SAP")) return "sap";
  if (up.includes("NINJA")) return "ninja";
  if (up.includes("ID EXPRESS")) return "idexpress";
  if (up.includes("SICEPAT")) return "sicepat";
  if (up.includes("ANTERAJA")) return "anteraja";
  return "jnt";
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = pickupSchema.safeParse(body);
    const courierName = parsed.success ? parsed.data.courier : "J&T Express";

    const order = await prisma.order.findFirst({
      where: { id, storeId: ctx.store.id },
      include: { items: { include: { product: true } } },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (order.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Pesanan dibatalkan tidak bisa di-pickup" },
        { status: 400 }
      );
    }

    let waybill = order.trackingNumber || "";
    let mode: "BITESHIP_LIVE" | "INTERNAL_AWB" = "INTERNAL_AWB";

    // 1. Live Server-Side Biteship Pick-Up & Auto-AWB if BITESHIP_API_KEY is set in .env
    const biteshipKey = process.env.BITESHIP_API_KEY;
    if (biteshipKey && !waybill && order.shippingAddress) {
      try {
        const res = await fetch("https://api.biteship.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${biteshipKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            shipper_contact_name: ctx.store.name,
            shipper_contact_phone: ctx.store.whatsappNumber || "0895710924080",
            origin_contact_name: ctx.store.name,
            origin_contact_phone: ctx.store.whatsappNumber || "0895710924080",
            origin_address: ctx.store.originCity || "Bogor",
            origin_postal_code: ctx.store.originPostalCode
              ? Number(ctx.store.originPostalCode)
              : undefined,
            destination_contact_name: order.customerName,
            destination_contact_phone: order.customerPhone || "0800000000",
            destination_address: order.shippingAddress,
            courier_company: mapCourierToBiteshipCode(courierName),
            courier_type: "reg",
            delivery_type: "now",
            order_note: order.orderCode,
            items: order.items.map((it) => ({
              name: it.product.name,
              value: it.priceAtPurchase,
              quantity: it.quantity,
              weight: Math.max(100, it.product.weightGrams || 250),
            })),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const liveWaybill = data?.courier?.waybill_id || data?.id;
          if (liveWaybill) {
            waybill = String(liveWaybill);
            mode = "BITESHIP_LIVE";
          }
        }
      } catch (err) {
        console.error("[pickup] Biteship live order failed, using fallback:", err);
      }
    }

    // 2. Structured Internal AWB Fallback when BITESHIP_API_KEY is not configured yet
    if (!waybill) {
      const prefix = mapCourierToBiteshipCode(courierName).toUpperCase().slice(0, 3);
      waybill = `HK-${prefix}-${Date.now().toString().slice(-7)}`;
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        courier: courierName,
        trackingNumber: waybill,
        status: order.status === "COMPLETED" ? "COMPLETED" : "SHIPPED",
        shippedAt: order.shippedAt ?? new Date(),
      },
    });

    // Optional server-side WA shipping notification
    if (order.customerPhone) {
      void sendAutomatedMessage({
        toPhone: order.customerPhone,
        message: `Halo ${order.customerName}, paket pesanan *${order.orderCode}* dari *${ctx.store.name}* telah dijadwalkan pick-up via *${courierName}* dengan No. Resi *${waybill}*.`,
      }).catch(() => {});
    }

    revalidatePath(`/s/${ctx.store.slug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json({
      ok: true,
      mode,
      order: updated,
      trackingNumber: waybill,
    });
  } catch (err) {
    console.error("POST /api/dashboard/orders/[id]/pickup error:", err);
    return NextResponse.json(
      { error: "Gagal memproses request pick-up" },
      { status: 500 }
    );
  }
}

