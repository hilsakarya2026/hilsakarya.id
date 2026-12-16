import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractResellers } from "@/lib/resellers";
import MerchantResellersClient, {
  type ResellerWithStats,
} from "@/components/dashboard/MerchantResellersClient";

export const dynamic = "force-dynamic";

export default async function DashboardResellersPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const resellers = extractResellers(ctx.store.themeConfig);

  const refOrders = await prisma.order.findMany({
    where: {
      storeId: ctx.store.id,
      status: { not: "CANCELLED" },
      isRts: false,
      notes: { contains: "[REF:" },
    },
    select: {
      notes: true,
      subtotalAmount: true,
      totalAmount: true,
    },
  });

  const enriched: ResellerWithStats[] = resellers.map((r) => {
    const marker = `[REF:${r.code}]`;
    const matched = refOrders.filter((o) => (o.notes || "").includes(marker));
    const totalSales = matched.reduce(
      (s, o) => s + (o.subtotalAmount || o.totalAmount),
      0
    );
    const totalCommission = Math.round(
      (totalSales * r.commissionPercent) / 100
    );
    return {
      ...r,
      orderCount: matched.length,
      totalSales,
      totalCommission,
    };
  });

  return (
    <MerchantResellersClient
      storeSlug={ctx.store.slug}
      initialResellers={enriched}
    />
  );
}

