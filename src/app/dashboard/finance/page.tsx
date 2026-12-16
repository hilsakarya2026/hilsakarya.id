import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantFinanceClient from "@/components/dashboard/MerchantFinanceClient";
import MerchantPayoutCard from "@/components/dashboard/MerchantPayoutCard";

export const dynamic = "force-dynamic";

export default async function DashboardFinancePage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [onlineAgg, posAgg, settledAgg, cogsItems, expenses, payouts] =
    await Promise.all([
      prisma.order.aggregate({
        where: {
          storeId: ctx.store.id,
          channel: "ONLINE",
          isRts: false,
          status: { not: "CANCELLED" },
        },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
      prisma.order.aggregate({
        where: {
          storeId: ctx.store.id,
          channel: "POS",
          isRts: false,
          status: { not: "CANCELLED" },
        },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
      prisma.order.aggregate({
        where: {
          storeId: ctx.store.id,
          channel: "ONLINE",
          isRts: false,
          status: { in: ["CONFIRMED", "SHIPPED", "COMPLETED"] },
        },
        _sum: { totalAmount: true },
      }),
      prisma.orderItem.findMany({
        where: {
          order: {
            storeId: ctx.store.id,
            isRts: false,
            status: { not: "CANCELLED" },
          },
        },
        select: {
          quantity: true,
          product: { select: { costPrice: true } },
        },
      }),
      prisma.expense.findMany({
        where: { storeId: ctx.store.id },
        orderBy: { incurredAt: "desc" },
        take: 100,
      }),
      prisma.payoutRequest.findMany({
        where: { storeId: ctx.store.id },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

  const totalCogs = cogsItems.reduce(
    (sum, item) => sum + item.quantity * (item.product?.costPrice ?? 0),
    0
  );
  const grossSettled = settledAgg._sum.totalAmount ?? 0;
  const withdrawnOrPending = payouts
    .filter((p) => p.status !== "REJECTED")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-8">
      <MerchantFinanceClient
        summary={{
          onlineRevenue: onlineAgg._sum.totalAmount ?? 0,
          onlineOrders: onlineAgg._count.id,
          posRevenue: posAgg._sum.totalAmount ?? 0,
          posOrders: posAgg._count.id,
          totalCogs,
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

      <MerchantPayoutCard
        availableBalance={Math.max(0, grossSettled - withdrawnOrPending)}
        defaultBank={
          (ctx.store.bankInfo as {
            bankName?: string;
            accountNumber?: string;
            accountHolder?: string;
          } | null) ?? {}
        }
        initialPayouts={payouts.map((p) => ({
          id: p.id,
          amount: p.amount,
          bankName: p.bankName,
          accountNumber: p.accountNumber,
          accountHolder: p.accountHolder,
          status: p.status,
          notes: p.notes,
          createdAt: p.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
