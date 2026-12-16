import { prisma } from "@/lib/prisma";
import MasterOrdersClient, {
  MasterOrderRow,
} from "@/components/admin/MasterOrdersClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      store: { select: { name: true, slug: true } },
      items: {
        include: {
          product: { select: { name: true } },
        },
      },
    },
  });

  const rows: MasterOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    channel: o.channel,
    storeName: o.store.name,
    storeSlug: o.store.slug,
    customerName: o.customerName,
    customerPhone: o.customerPhone ?? "-",
    itemsSummary: o.items
      .map((i) => `${i.product.name} (${i.quantity}x)`)
      .join(", "),
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    status: o.status,
    isRts: o.isRts,
    courier: o.courier,
    trackingNumber: o.trackingNumber,
    createdAt: o.createdAt.toISOString(),
  }));

  return <MasterOrdersClient initialOrders={rows} />;
}
