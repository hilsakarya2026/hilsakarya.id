import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantCsClient from "@/components/dashboard/MerchantCsClient";

export const dynamic = "force-dynamic";

export default async function DashboardCsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const agents = await prisma.csAgent.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
    },
  });

  return (
    <MerchantCsClient
      storeName={ctx.store.name}
      fallbackWa={ctx.store.whatsappNumber ?? ""}
      initialAgents={agents.map((a) => ({
        id: a.id,
        name: a.name,
        whatsappNumber: a.whatsappNumber,
        isActive: a.isActive,
        weight: a.weight,
        assignedCount: a.assignedCount,
        orderCount: a._count.orders,
      }))}
    />
  );
}

