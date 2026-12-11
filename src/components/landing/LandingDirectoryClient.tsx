"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ExternalLink,
  ScanBarcode,
  Search,
  ShoppingBag,
  Store,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface DirectoryStore {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  themeColor: string;
  isVerified: boolean;
  workspaceMode: "STOREFRONT" | "POS" | "HYBRID";
  plan: "FREE" | "PRO";
  _count: { products: number };
}

export interface DirectoryProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  badge: string | null;
  category: string;
  store: {
    name: string;
    slug: string;
    isVerified: boolean;
    themeColor: string;
  };
}

export default function LandingDirectoryClient({
  stores,
  products,
  primaryColor,
  primaryCtaHref,
}: {
  stores: DirectoryStore[];
  products: DirectoryProduct[];
  primaryColor: string;
  primaryCtaHref: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const categories = useMemo(() => {
    const set = new Set<string>(["Semua"]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        (s.bio ?? "").toLowerCase().includes(q)
    );
  }, [stores, query]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === "Semua" || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.store.name.toLowerCase().includes(q)
      );
    });
  }, [products, query, category]);

  return (
    <div className="space-y-12">
      {/* Dual-Track Service Explanation (Storefront + Offline-First POS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-[#c95605] text-xs font-extrabold">
              <Store className="w-3.5 h-3.5" />
              Jalur 1 · Toko Online &amp; Katalog
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Etalase Link Toko &amp; Pesan via WhatsApp
            </h3>
            <p className="text-sm font-medium text-slate-600 leading-relaxed">
              Aktifkan halaman toko online siap bagikan (<code className="font-bold text-[#102850]">/s/nama-toko</code>{" "}
              atau pakai domain sendiri di paket PRO). Pembeli tinggal pesan tanpa ribet, nota langsung tercatat rapi dan dikirim ke WhatsApp Anda.
            </p>
          </div>
          <Link
            href={primaryCtaHref}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#102850] hover:underline"
          >
            <span>Buka Toko Online Gratis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#102850]/15 bg-[#102850] text-white p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F07418] text-white text-xs font-extrabold">
              <ScanBarcode className="w-3.5 h-3.5" />
              Jalur 2 · Kasir Toko (Tetap Jalan Tanpa Sinyal)
            </span>
            <h3 className="text-xl font-extrabold text-white">
              Kasir Barcode, Cek Stok &amp; Tutup Shift Harian
            </h3>
            <p className="text-sm font-medium text-white/85 leading-relaxed">
              Tetap bisa melayani pembeli walau koneksi internet sedang mati — transaksi tersimpan aman di perangkat lalu tersinkron otomatis saat online kembali. Lengkap dengan scan barcode kamera/USB, cetak label harga, dan rekap kas harian.
            </p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#F07418] hover:underline"
          >
            <span>Buka Aplikasi Kasir</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Interactive Search & Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama toko, slug /s/..., atau produk pilihan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#F07418]"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                category === cat
                  ? "text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
              style={
                category === cat ? { backgroundColor: primaryColor } : undefined
              }
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Verified Stores Grid */}
      {filteredStores.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store) => (
            <Link
              key={store.id}
              href={`/s/${store.slug}`}
              className="group bg-white rounded-3xl border border-slate-200 hover:border-orange-300 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
            >
              <div className="h-32 bg-slate-100 relative overflow-hidden">
                {store.bannerUrl ? (
                  <img
                    src={store.bannerUrl}
                    alt={store.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full opacity-90"
                    style={{ backgroundColor: store.themeColor }}
                  />
                )}
                {store.plan === "PRO" && (
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#102850] text-white text-[10px] font-extrabold tracking-wider">
                    PRO
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-3 -mt-10 mb-3">
                  <div className="w-14 h-14 rounded-2xl bg-white p-1 shadow-md border border-slate-100 overflow-hidden shrink-0">
                    {store.logoUrl ? (
                      <img
                        src={store.logoUrl}
                        alt={store.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div
                        className="w-full h-full rounded-xl flex items-center justify-center text-white font-extrabold"
                        style={{ backgroundColor: store.themeColor }}
                      >
                        {store.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="pt-5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-extrabold text-slate-900 truncate">
                        {store.name}
                      </h3>
                      {store.isVerified && (
                        <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600 truncate">
                      /s/{store.slug}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 line-clamp-2 flex-1">
                  {store.bio || "Toko online resmi terverifikasi di hilsakarya.id."}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{store._count.products} Produk Aktif</span>
                  <span className="inline-flex items-center gap-1 text-[#F07418] group-hover:translate-x-0.5 transition-transform">
                    Kunjungi <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-sm font-semibold text-slate-600">
          Tidak ada toko yang cocok dengan pencarian Anda.
        </div>
      )}

      {/* Trending Products Grid */}
      {filteredProducts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Produk Pilihan Lintas Toko
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/s/${product.store.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 hover:border-orange-300 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
              >
                <div className="aspect-square bg-slate-100 relative overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ShoppingBag className="w-10 h-10" />
                    </div>
                  )}
                  {product.badge && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#F07418] text-white text-[10px] font-extrabold shadow-xs">
                      {product.badge}
                    </span>
                  )}
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-1.5">
                  <div>
                    <div className="text-[11px] font-bold text-slate-600 truncate">
                      {product.store.name} · {product.category}
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 line-clamp-2 mt-0.5">
                      {product.name}
                    </h4>
                  </div>
                  <div className="text-sm font-extrabold text-[#102850] pt-1">
                    {formatRupiah(product.price)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

