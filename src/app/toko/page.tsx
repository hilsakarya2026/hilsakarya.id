import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { getLandingConfig, getShowcaseData } from "@/lib/landing";
import LandingDirectoryClient from "@/components/landing/LandingDirectoryClient";

export const dynamic = "force-dynamic";

export default async function TokoDirectoryPage() {
  const [config, showcase] = await Promise.all([
    getLandingConfig(),
    getShowcaseData(),
  ]);

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-extrabold text-base text-[#102850]"
            >
              <img
                src="/logo-mark.png"
                alt={config.platformName}
                className="w-8 h-8 object-contain"
              />
              <span>HILSAKARYA.ID</span>
            </Link>
            <span className="hidden sm:inline text-slate-300">/</span>
            <span className="hidden sm:inline text-xs font-bold text-slate-600">
              Direktori Toko &amp; Katalog Publik
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-xs font-bold text-[#102850] hover:bg-slate-100"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-full text-xs font-extrabold text-white bg-[#F07418] hover:opacity-95 shadow-xs"
            >
              Daftar Toko Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#102850] mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F07418]">
              <Store className="w-4 h-4" />
              <span>Direktori Katalog Publik</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102850] tracking-tight mt-1">
              Jelajah Toko &amp; Produk UMKM {config.platformName}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Cari produk lintas toko, filter berdasarkan kategori, dan belanja langsung di etalase UMKM terverifikasi.
            </p>
          </div>
        </div>

        <LandingDirectoryClient
          stores={showcase.stores}
          products={showcase.products}
          primaryColor={config.primaryColor}
          primaryCtaHref="/register"
        />
      </main>
    </div>
  );
}
