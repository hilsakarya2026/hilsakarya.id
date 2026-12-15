import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantProductsClient from "@/components/dashboard/MerchantProductsClient";

export const dynamic = "force-dynamic";

export default async function DashboardProductsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const products = await prisma.product.findMany({
    where: { storeId: ctx.store.id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <MerchantProductsClient
      storeSlug={ctx.store.slug}
      themeColor={ctx.store.themeColor}
      initialProducts={products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        sku: p.sku,
        barcode: p.barcode,
        rackLocation: p.rackLocation,
        costPrice: p.costPrice,
        price: p.price,
        stock: p.stock,
        category: p.category,
        imageUrl: p.imageUrl,
        badge: p.badge,
        isActive: p.isActive,
        sortOrder: p.sortOrder,
      }))}
    />
  );
}

