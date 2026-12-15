import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import MerchantOverviewClient from "@/components/dashboard/MerchantOverviewClient";
import MerchantLifecycleWidget from "@/components/dashboard/MerchantLifecycleWidget";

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
    cashierCount,
    deviceCount,
    shippedCount,
    landingConfig,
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
    prisma.cashier.count({
      where: { storeId: ctx.store.id, isActive: true },
    }),
    prisma.posDevice.count({
      where: { storeId: ctx.store.id, isRevoked: false },
    }),
    prisma.order.count({
      where: {
        storeId: ctx.store.id,
        OR: [
          { status: "SHIPPED" },
          { trackingNumber: { not: null } },
        ],
      },
    }),
    getLandingConfig(),
  ]);

  const revenue = revenueAgg._sum.totalAmount ?? 0;
  const expenses = expensesAgg._sum.amount ?? 0;
  const bankInfo = ctx.store.bankInfo as { accountNumber?: string } | null;
  const hasProfileAndPayment = Boolean(
    ctx.store.whatsappNumber &&
      (ctx.store.qrisImageUrl || bankInfo?.accountNumber)
  );

  return (
    <div className="space-y-6">
      <MerchantLifecycleWidget
        data={{
          storeName: ctx.store.name,
          storeSlug: ctx.store.slug,
          plan: ctx.store.plan,
          planExpiresAt: ctx.store.planExpiresAt?.toISOString() ?? null,
          hasProfileAndPayment,
          productCount,
          isPublished: ctx.store.isPublished,
          cashierCount,
          deviceCount,
          orderCount,
          shippedCount,
          completedRevenue: revenue,
          hotlineWaUrl:
            landingConfig.whatsappUrl || "https://wa.me/62895710924080",
        }}
      />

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
    </div>
  );
}
