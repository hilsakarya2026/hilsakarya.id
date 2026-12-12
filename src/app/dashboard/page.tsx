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

  const [
    productCount,
    lowStockCount,
    orderCount,
    revenueAgg,
    expensesAgg,
    recentOrders,
  ] = await Promise.all([
    prisma.product.count({ where: { storeId: ctx.store.id } }),
    prisma.product.count({
      where: { storeId: ctx.store.id, isActive: true, stock: { lte: 5 } },
    }),
    prisma.order.count({ where: { storeId: ctx.store.id } }),
    prisma.order.aggregate({
      where: { storeId: ctx.store.id, status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),
    prisma.expense.aggregate({
      where: { storeId: ctx.store.id },
      _sum: { amount: true },
    }),
    prisma.order.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        orderCode: true,
        channel: true,
        customerName: true,
        totalAmount: true,
        status: true,
        paymentMethod: true,
        createdAt: true,
      },
    }),
  ]);

  const revenue = revenueAgg._sum.totalAmount ?? 0;
  const expenses = expensesAgg._sum.amount ?? 0;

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
        workspaceMode: ctx.store.workspaceMode,
      }}
      stats={{
        productCount,
        lowStockCount,
        orderCount,
        revenue,
        expenses,
        netProfit: revenue - expenses,
      }}
      recentOrders={recentOrders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        channel: o.channel,
        customerName: o.customerName,
        totalAmount: o.totalAmount,
        status: o.status,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
