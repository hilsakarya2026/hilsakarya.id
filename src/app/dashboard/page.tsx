import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantOverviewClient from "@/components/dashboard/MerchantOverviewClient";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [productCount, orderCount, revenueAgg, recentOrders] =
    await Promise.all([
      prisma.product.count({ where: { storeId: ctx.store.id } }),
      prisma.order.count({ where: { storeId: ctx.store.id } }),
      prisma.order.aggregate({
        where: { storeId: ctx.store.id, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      prisma.order.findMany({
        where: { storeId: ctx.store.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return (
    <MerchantOverviewClient
      store={{
        id: ctx.store.id,
        name: ctx.store.name,
        slug: ctx.store.slug,
        bio: ctx.store.bio ?? "",
        themeColor: ctx.store.themeColor,
        layoutStyle: ctx.store.layoutStyle,
        whatsappNumber: ctx.store.whatsappNumber ?? "",
        isVerified: ctx.store.isVerified,
        isActive: ctx.store.isActive,
      }}
      stats={{
        productCount,
        orderCount,
        revenue: revenueAgg._sum.totalAmount ?? 0,
      }}
      recentOrders={recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        totalAmount: o.totalAmount,
        status: o.status,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}

