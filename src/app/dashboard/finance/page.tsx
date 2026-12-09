import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantFinanceClient from "@/components/dashboard/MerchantFinanceClient";

export const dynamic = "force-dynamic";

export default async function DashboardFinancePage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [onlineAgg, posAgg, expenses] = await Promise.all([
    prisma.order.aggregate({
      where: {
        storeId: ctx.store.id,
        channel: "ONLINE",
        status: { not: "CANCELLED" },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    }),
    prisma.order.aggregate({
      where: {
        storeId: ctx.store.id,
        channel: "POS",
        status: { not: "CANCELLED" },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    }),
    prisma.expense.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { incurredAt: "desc" },
      take: 100,
    }),
  ]);

  return (
    <MerchantFinanceClient
      summary={{
        onlineRevenue: onlineAgg._sum.totalAmount ?? 0,
        onlineOrders: onlineAgg._count.id,
        posRevenue: posAgg._sum.totalAmount ?? 0,
        posOrders: posAgg._count.id,
      }}
      initialExpenses={expenses.map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        amount: e.amount,
        notes: e.notes,
        incurredAt: e.incurredAt.toISOString(),
      }))}
    />
  );
}

