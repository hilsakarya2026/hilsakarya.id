import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getLandingConfig } from "@/lib/landing";
import { resolveStorePaymentPreferences } from "@/lib/integrations/payment-gateway";
import StorefrontClient from "@/components/storefront/StorefrontClient";
import StorePixels from "@/components/storefront/StorePixels";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";

export const dynamic = "force-dynamic";

export default async function CustomDomainStorefrontPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  const normalizedDomain = decodeURIComponent(domain)
    .toLowerCase()
    .replace(/^www\./, "");

  const [store, landingConfig] = await Promise.all([
    prisma.store.findFirst({
      where: {
        OR: [
          { customDomain: normalizedDomain },
          { customDomain: `www.${normalizedDomain}` },
        ],
      },
      include: {
        products: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        },
      },
    }),
    getLandingConfig(),
  ]);

  if (landingConfig.maintenanceMode) {
    return (
      <MaintenanceScreen
        platformName={landingConfig.platformName}
        message={landingConfig.maintenanceMessage}
        hotline={landingConfig.hotline}
        whatsappUrl={landingConfig.whatsappUrl}
      />
    );
  }

  if (!store) {
    notFound();
  }

  if (
    !store.isActive ||
    !store.isPublished ||
    !store.isStorefrontPublic ||
    store.plan !== "PRO"
  ) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg border border-slate-200 space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Domain Toko Belum Aktif
          </h1>
          <p className="text-sm text-slate-600 font-medium">
            Etalase <span className="font-bold text-slate-900">{store.name}</span>{" "}
            saat ini belum aktif atau membutuhkan paket PRO.
          </p>
          <Link
            href="https://hilsakarya.id"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#102850] text-white text-sm font-bold"
          >
            Kembali ke {landingConfig.platformName}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <StorePixels
        metaPixelId={store.metaPixelId}
        tiktokPixelId={store.tiktokPixelId}
        gtmId={store.gtmId}
      />
      <StorefrontClient
        platformName={landingConfig.platformName}
        store={{
          id: store.id,
          name: store.name,
          slug: store.slug,
          bio: store.bio,
          logoUrl: store.logoUrl,
          bannerUrl: store.bannerUrl,
          themeColor: store.themeColor,
          layoutStyle: store.layoutStyle,
          isVerified: store.isVerified,
          whatsappNumber: store.whatsappNumber,
          originCity: store.originCity || "Bogor",
          qrisImageUrl: store.qrisImageUrl,
          paymentPreferences: resolveStorePaymentPreferences(
            store.paymentGatewayConfig,
            store.codConfig
          ),
          bankInfo:
            (store.bankInfo as {
              bankName?: string;
              accountNumber?: string;
              accountHolder?: string;
            } | null) ?? null,
          codConfig:
            (store.codConfig as {
              enabled?: boolean;
              maxRadiusKm?: number;
              flatFee?: number;
              notes?: string;
            } | null) ?? null,
          products: store.products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            price: p.price,
            weightGrams: p.weightGrams,
            stock: p.stock,
            category: p.category,
            imageUrl: p.imageUrl,
            badge: p.badge,
          })),
        }}
      />
    </>
  );
}
