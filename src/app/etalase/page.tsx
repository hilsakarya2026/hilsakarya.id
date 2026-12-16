import React from "react";
import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { getShowcaseData } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

export default async function EtalasePage() {
  const showcase = await getShowcaseData();

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F07418]">
              <Store className="w-4 h-4" />
              <span>Etalase Merchant Pilihan</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
              Toko Unggulan di hilsakarya.id
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Lihat contoh nyata toko UMKM yang sudah aktif berjualan online
              menggunakan etalase digital hilsakarya.id.
            </p>
          </div>
          <Link
            href="/toko"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-[#102850] hover:opacity-95 shrink-0"
          >
            <span>Cari di Direktori Lengkap</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="py-12 sm:py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {showcase.stores.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center space-y-3">
              <p className="text-base font-bold text-slate-700">
                Belum ada toko publik yang ditampilkan saat ini.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-white bg-[#F07418]"
              >
                <span>Daftarkan Toko Anda Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {showcase.stores.map((store) => (
                <Link
                  key={store.id}
                  href={`/s/${store.slug}`}
                  className="group rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                >
                  <div
                    className="h-32 relative overflow-hidden flex items-center justify-center"
                    style={{
                      background: store.bannerUrl
                        ? store.themeColor || "#102850"
                        : `linear-gradient(135deg, ${store.themeColor || "#102850"} 0%, #1B3B6F 100%)`,
                    }}
                  >
                    {store.bannerUrl ? (
                      <img
                        src={store.bannerUrl}
                        alt={store.name}
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex items-center gap-3 px-4 text-white/95">
                        {store.logoUrl ? (
                          <img
                            src={store.logoUrl}
                            alt={store.name}
                            className="w-12 h-12 rounded-2xl object-cover bg-white p-1 shadow-md"
                          />
                        ) : (
                          <span className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                            <Store className="w-6 h-6 text-white" />
                          </span>
                        )}
                        <span className="text-sm font-extrabold tracking-tight line-clamp-1">
                          {store.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-base font-extrabold text-slate-900 group-hover:text-[#F07418] transition-colors truncate">
                          {store.name}
                        </h2>
                        {store.isVerified && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 shrink-0">
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        /s/{store.slug}
                      </p>
                      {store.bio && (
                        <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
                          {store.bio}
                        </p>
                      )}
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">
                        {store._count.products} produk aktif
                      </span>
                      <span className="text-[#102850] group-hover:text-[#F07418] inline-flex items-center gap-1">
                        Kunjungi Toko <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicPageShell>
  );
}

