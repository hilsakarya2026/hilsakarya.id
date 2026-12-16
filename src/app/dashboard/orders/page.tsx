import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantOrdersClient from "@/components/dashboard/MerchantOrdersClient";

export const dynamic = "force-dynamic";

export default async function DashboardOrdersPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { createdAt: "desc" },
    take: 250,
    include: {
      csAgent: { select: { name: true } },
      items: {
        include: {
          product: { select: { name: true } },
        },
      },
    },
  });

  return (
    <MerchantOrdersClient
      storeName={ctx.store.name}
      initialOrders={orders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        channel: o.channel,
        customerName: o.customerName,
        customerEmail: o.customerEmail ?? "-",
        customerPhone: o.customerPhone ?? "-",
        shippingAddress: o.shippingAddress ?? "Transaksi Kasir POS",
        notes: o.notes,
        totalAmount: o.totalAmount,
        paymentMethod: o.paymentMethod,
        status: o.status,
        courier: o.courier ?? "",
        trackingNumber: o.trackingNumber ?? "",
        isRts: o.isRts,
        csAgentName: o.csAgent?.name ?? null,
        paidAt: o.paidAt?.toISOString() ?? null,
        shippedAt: o.shippedAt?.toISOString() ?? null,
        deliveredAt: o.deliveredAt?.toISOString() ?? null,
        createdAt: o.createdAt.toISOString(),
        items: o.items.map((i) => ({
          id: i.id,
          quantity: i.quantity,
          priceAtPurchase: i.priceAtPurchase,
          productName: i.product.name,
        })),
      }))}
    />
  );
}
