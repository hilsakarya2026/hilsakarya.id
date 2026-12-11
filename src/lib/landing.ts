import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_LANDING_CONFIG,
  LandingConfigData,
  normalizeLandingConfig,
} from "@/lib/defaults";

export const getLandingConfig = unstable_cache(
  async (): Promise<LandingConfigData> => {
    try {
      const config = await prisma.landingConfig.findUnique({
        where: { id: "main" },
      });
      if (!config) {
        return DEFAULT_LANDING_CONFIG;
      }
      return normalizeLandingConfig(
        config as unknown as Partial<Record<keyof LandingConfigData, unknown>>
      );
    } catch {
      return DEFAULT_LANDING_CONFIG;
    }
  },
  ["landing-config-main"],
  { revalidate: 30, tags: ["landing-config"] }
);

export const getShowcaseData = unstable_cache(
  async () => {
    try {
      const [stores, products, activeStoreCount, activeProductCount, totalOrderCount] =
        await Promise.all([
          prisma.store.findMany({
            where: {
              isActive: true,
              isPublished: true,
              isStorefrontPublic: true,
            },
            orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
            take: 12,
            select: {
              id: true,
              name: true,
              slug: true,
              bio: true,
              logoUrl: true,
              bannerUrl: true,
              themeColor: true,
              isVerified: true,
              workspaceMode: true,
              plan: true,
              _count: {
                select: {
                  products: { where: { isActive: true } },
                },
              },
            },
          }),
          prisma.product.findMany({
            where: {
              isActive: true,
              store: {
                isActive: true,
                isPublished: true,
                isStorefrontPublic: true,
              },
            },
            orderBy: [{ store: { isVerified: "desc" } }, { createdAt: "desc" }],
            take: 16,
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              imageUrl: true,
              badge: true,
              category: true,
              store: {
                select: {
                  name: true,
                  slug: true,
                  isVerified: true,
                  themeColor: true,
                },
              },
            },
          }),
          prisma.store.count({ where: { isActive: true } }),
          prisma.product.count({
            where: { isActive: true, store: { isActive: true } },
          }),
          prisma.order.count({ where: { status: { not: "CANCELLED" } } }),
        ]);

      return {
        stores,
        products,
        metrics: {
          activeStoreCount,
          activeProductCount,
          totalOrderCount,
        },
      };
    } catch {
      return {
        stores: [],
        products: [],
        metrics: {
          activeStoreCount: 0,
          activeProductCount: 0,
          totalOrderCount: 0,
        },
      };
    }
  },
  ["landing-showcase-data"],
  { revalidate: 30, tags: ["showcase"] }
);
