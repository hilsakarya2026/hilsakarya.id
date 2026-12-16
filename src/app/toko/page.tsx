import React from "react";
import { Store } from "lucide-react";
import { getLandingConfig, getShowcaseData } from "@/lib/landing";
import LandingDirectoryClient from "@/components/landing/LandingDirectoryClient";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

export default async function TokoDirectoryPage() {
  const [config, showcase] = await Promise.all([
    getLandingConfig(),
    getShowcaseData(),
  ]);

  return (
    <PublicPageShell>
      <div className="bg-[#F6F8FC] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F07418]">
              <Store className="w-4 h-4" />
              <span>Direktori Katalog Publik</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102850] tracking-tight">
              Jelajah Toko &amp; Produk UMKM {config.platformName}
            </h1>
            <p className="text-sm text-slate-600">
              Cari produk lintas toko, filter berdasarkan kategori, dan belanja
              langsung di etalase UMKM terverifikasi.
            </p>
          </div>

          <LandingDirectoryClient
            stores={showcase.stores}
            products={showcase.products}
            primaryColor={config.primaryColor}
            primaryCtaHref="/register"
          />
        </div>
      </div>
    </PublicPageShell>
  );
}
