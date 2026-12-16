import React from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { getShowcaseData } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

export default async function EtalaseProdukPage() {
  const showcase = await getShowcaseData();

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F07418]">
              <ShoppingBag className="w-4 h-4" />
              <span>Katalog Lintas Toko</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
              Produk Pilihan UMKM
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Temukan produk unggulan dari berbagai toko lokal yang siap dipesan
              langsung melalui etalase hilsakarya.id.
            </p>
          </div>
          <Link
            href="/toko"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-[#102850] hover:opacity-95 shrink-0"
          >
            <span>Filter &amp; Cari Produk</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="py-12 sm:py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {showcase.products.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center space-y-3">
              <p className="text-base font-bold text-slate-700">
                Belum ada produk publik yang ditampilkan saat ini.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-white bg-[#F07418]"
              >
                <span>Mulai Jualan Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {showcase.products.map((product) => (
                <Link
                  key={product.id}
                  href={`/s/${product.store.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-square bg-slate-100 overflow-hidden relative">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                    )}
                    {product.badge && (
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#F07418] text-white text-[10px] font-extrabold">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 truncate">
                        {product.store.name}
                      </div>
                      <div className="text-sm font-extrabold text-slate-900 line-clamp-2 mt-0.5">
                        {product.name}
                      </div>
                    </div>
                    <div className="text-sm font-black text-[#F07418]">
                      Rp {product.price.toLocaleString("id-ID")}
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

