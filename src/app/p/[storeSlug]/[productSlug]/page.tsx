import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductSalesPageClient from "@/components/storefront/ProductSalesPageClient";
import StorePixels from "@/components/storefront/StorePixels";

export const dynamic = "force-dynamic";

export default async function SingleProductSalesPage({
  params,
}: {
  params: Promise<{ storeSlug: string; productSlug: string }>;
}) {
  const { storeSlug, productSlug } = await params;

  const store = await prisma.store.findUnique({
    where: { slug: storeSlug },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      themeColor: true,
      isVerified: true,
      isActive: true,
      isPublished: true,
      isStorefrontPublic: true,
      whatsappNumber: true,
      qrisImageUrl: true,
      bankInfo: true,
      codConfig: true,
      originCity: true,
      metaPixelId: true,
      tiktokPixelId: true,
      gtmId: true,
    },
  });

  if (!store || !store.isActive || !store.isPublished || !store.isStorefrontPublic) {
    notFound();
  }

  const product = await prisma.product.findFirst({
    where: {
      storeId: store.id,
      slug: productSlug,
      isActive: true,
    },
  });

  if (!product) {
    notFound();
  }

  const bumpProduct = product.bumpProductId
    ? await prisma.product.findFirst({
        where: {
          id: product.bumpProductId,
          storeId: store.id,
          isActive: true,
          stock: { gt: 0 },
        },
        select: {
          id: true,
          name: true,
          price: true,
          imageUrl: true,
          weightGrams: true,
          description: true,
        },
      })
    : null;

  return (
    <>
      <StorePixels
        metaPixelId={store.metaPixelId}
        tiktokPixelId={store.tiktokPixelId}
        gtmId={store.gtmId}
      />
      <ProductSalesPageClient
        store={{
          name: store.name,
          slug: store.slug,
          themeColor: store.themeColor,
          isVerified: store.isVerified,
          whatsappNumber: store.whatsappNumber,
          qrisImageUrl: store.qrisImageUrl,
          originCity: store.originCity || "Bogor",
          bankInfo:
            (store.bankInfo as {
              bankName?: string;
              accountNumber?: string;
              accountHolder?: string;
            } | null) ?? null,
        }}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          weightGrams: product.weightGrams,
          stock: product.stock,
          category: product.category,
          imageUrl: product.imageUrl,
          badge: product.badge,
        }}
        bumpProduct={
          bumpProduct
            ? {
                ...bumpProduct,
                specialPrice:
                  product.bumpDiscountPrice &&
                  product.bumpDiscountPrice < bumpProduct.price
                    ? product.bumpDiscountPrice
                    : bumpProduct.price,
              }
            : null
        }
      />
    </>
  );
}

