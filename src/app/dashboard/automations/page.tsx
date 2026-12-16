import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import {
  extractAutomationConfig,
  extractAutomationLogs,
} from "@/lib/automations";
import { getMessagingEnvStatus } from "@/lib/integrations/messaging-gateway";
import MerchantAutomationsClient from "@/components/dashboard/MerchantAutomationsClient";

export const dynamic = "force-dynamic";

export default async function DashboardAutomationsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [pendingOrders, completedOrders] = await Promise.all([
    prisma.order.findMany({
      where: {
        storeId: ctx.store.id,
        channel: "ONLINE",
        status: "PENDING_PAYMENT",
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        orderCode: true,
        customerName: true,
        customerPhone: true,
        totalAmount: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.order.findMany({
      where: {
        storeId: ctx.store.id,
        channel: "ONLINE",
        status: "COMPLETED",
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        orderCode: true,
        customerName: true,
        customerPhone: true,
        totalAmount: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const msgStatus = getMessagingEnvStatus();
  const hasServerWaKey =
    msgStatus.FONNTE || msgStatus.WABLAS || msgStatus.ZENZIVA;

  return (
    <MerchantAutomationsClient
      initialConfig={extractAutomationConfig(ctx.store.themeConfig)}
      initialLogs={extractAutomationLogs(ctx.store.themeConfig)}
      hasServerWaKey={hasServerWaKey}
      pendingOrders={pendingOrders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        customerName: o.customerName,
        customerPhone: o.customerPhone || "",
        totalAmount: o.totalAmount,
        status: o.status,
        createdAt: o.createdAt.toISOString(),
      }))}
      completedOrders={completedOrders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        customerName: o.customerName,
        customerPhone: o.customerPhone || "",
        totalAmount: o.totalAmount,
        status: o.status,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}

