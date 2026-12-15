import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import ShippingLabelClient from "@/components/dashboard/ShippingLabelClient";

export const dynamic = "force-dynamic";

export default async function OrderShippingLabelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, storeId: ctx.store.id },
    include: {
      items: {
        include: {
          product: { select: { name: true, sku: true, weightGrams: true } },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const totalWeightGrams = order.items.reduce(
    (sum, i) => sum + (i.product.weightGrams || 250) * i.quantity,
    0
  );

  return (
    <ShippingLabelClient
      store={{
        name: ctx.store.name,
        whatsappNumber: ctx.store.whatsappNumber ?? "-",
        originCity: ctx.store.originCity ?? "Indonesia",
      }}
      order={{
        orderCode: order.orderCode,
        customerName: order.customerName,
        customerPhone: order.customerPhone ?? "-",
        destinationCity: order.destinationCity ?? "",
        shippingAddress: order.shippingAddress ?? "-",
        notes: order.notes ?? "",
        courier: order.courier ?? "KURIR TOKO",
        shippingService: order.shippingService ?? "REG",
        trackingNumber: order.trackingNumber ?? "",
        paymentMethod: order.paymentMethod,
        totalAmount: order.totalAmount,
        totalWeightGrams,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((i) => ({
          name: i.product.name,
          sku: i.product.sku ?? "-",
          quantity: i.quantity,
        })),
      }}
    />
  );
}

