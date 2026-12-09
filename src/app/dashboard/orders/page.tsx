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
    include: {
      items: {
        include: {
          product: { select: { name: true } },
        },
      },
    },
  });

  return (
    <MerchantOrdersClient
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

