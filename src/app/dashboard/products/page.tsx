import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractProductVariantsMap } from "@/lib/product-variants";
import MerchantProductsClient from "@/components/dashboard/MerchantProductsClient";
import ProductVariantsCard from "@/components/dashboard/ProductVariantsCard";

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

  const variantsMap = extractProductVariantsMap(ctx.store.themeConfig);

  return (
    <div className="space-y-8">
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

      <ProductVariantsCard
        products={products.map((p) => ({ id: p.id, name: p.name }))}
        initialVariantsMap={variantsMap}
      />
    </div>
  );
}
