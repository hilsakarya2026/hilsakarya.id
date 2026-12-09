import { prisma } from "@/lib/prisma";
import MasterStoresClient, {
  AdminStoreItem,
} from "@/components/admin/MasterStoresClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminStoresPage() {
  const stores = await prisma.store.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { name: true, email: true } },
      orders: {
        where: { status: { not: "CANCELLED" } },
        select: { totalAmount: true },
      },
      _count: { select: { products: true, orders: true } },
    },
  });

  const formatted: AdminStoreItem[] = stores.map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    themeColor: s.themeColor,
    isVerified: s.isVerified,
    isActive: s.isActive,
    isPublished: s.isPublished,
    plan: s.plan,
    workspaceMode: s.workspaceMode,
    customDomain: s.customDomain,
    ownerName: s.owner.name ?? "Tanpa Nama",
    ownerEmail: s.owner.email,
    productCount: s._count.products,
    orderCount: s._count.orders,
    totalRevenue: s.orders.reduce((sum, o) => sum + o.totalAmount, 0),
    createdAt: s.createdAt.toISOString(),
  }));

  return <MasterStoresClient initialStores={formatted} />;
}

