import { prisma } from "@/lib/prisma";
import { resolveStorePlanLimits } from "@/lib/plan-limits";
import MasterStoresClient, {
  AdminStoreItem,
} from "@/components/admin/MasterStoresClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminStoresPage() {
  const [stores, revenueGroups] = await Promise.all([
    prisma.store.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { name: true, email: true } },
        _count: { select: { products: true, orders: true } },
      },
    }),
    prisma.order.groupBy({
      by: ["storeId"],
      where: { status: { not: "CANCELLED" }, isRts: false },
      _sum: { totalAmount: true },
    }),
  ]);

  const revenueMap = new Map(
    revenueGroups.map((g) => [g.storeId, g._sum.totalAmount ?? 0])
  );

  const formatted: AdminStoreItem[] = stores.map((s) => {
    const limits = resolveStorePlanLimits({
      plan: s.plan,
      themeConfig: s.themeConfig,
    });
    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      themeColor: s.themeColor,
      isVerified: s.isVerified,
      isActive: s.isActive,
      isPublished: s.isPublished,
      plan: s.plan,
      subscriptionTier: limits.tier,
      workspaceMode: s.workspaceMode,
      customDomain: s.customDomain,
      ownerName: s.owner.name ?? "Tanpa Nama",
      ownerEmail: s.owner.email,
      productCount: s._count.products,
      orderCount: s._count.orders,
      totalRevenue: revenueMap.get(s.id) ?? 0,
      createdAt: s.createdAt.toISOString(),
    };
  });

  return <MasterStoresClient initialStores={formatted} />;
}
