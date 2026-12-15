import { prisma } from "@/lib/prisma";
import OrderTrackingClient, {
  type TrackedOrder,
} from "@/components/tracking/OrderTrackingClient";

export const dynamic = "force-dynamic";

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const code = (params.code ?? "").trim().toUpperCase();

  let initialOrder: TrackedOrder | null = null;
  let initialError: string | null = null;

  if (code.length >= 5) {
    const found = await prisma.order.findUnique({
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

    if (found) {
      initialOrder = {
        orderCode: found.orderCode,
        channel: found.channel,
        status: found.status,
        paymentMethod: found.paymentMethod,
        totalAmount: found.totalAmount,
        courier: found.courier,
        trackingNumber: found.trackingNumber,
        createdAt: found.createdAt.toISOString(),
        paidAt: found.paidAt?.toISOString() ?? null,
        shippedAt: found.shippedAt?.toISOString() ?? null,
        deliveredAt: found.deliveredAt?.toISOString() ?? null,
        store: found.store,
        items: found.items.map((i) => ({
          name: i.product.name,
          quantity: i.quantity,
          priceAtPurchase: i.priceAtPurchase,
        })),
      };
    } else {
      initialError = `Pesanan dengan kode "${code}" tidak ditemukan.`;
    }
  }

  return (
    <OrderTrackingClient
      initialCode={code}
      initialOrder={initialOrder}
      initialError={initialError}
    />
  );
}
