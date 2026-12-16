import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

const ARTICLES = [
  {
    category: "Toko Online",
    title: "Cara Membuat Katalog WhatsApp yang Rapi agar Pembeli Langsung Checkout",
    excerpt:
      "Pelajari bagaimana struktur foto produk, harga jelas, dan form order 1-halaman membantu mengurangi chat PHP dan mempercepat transaksi.",
    readTime: "4 menit baca",
    href: "/toko-online/form-order",
  },
  {
    category: "Kasir POS",
    title: "Kenapa Kasir Offline-First Penting untuk Toko Retail & Kedai Ramai?",
    excerpt:
      "Jangan biarkan sinyal putus membuat antrean kasir macet. Pahami cara kerja sinkronisasi lokal otomatis di hilsakarya.id.",
    readTime: "3 menit baca",
    href: "/kasir-pos/offline",
  },
  {
    category: "Keuangan UMKM",
    title: "Tips Menghitung HPP dan Laba Bersih Harian Tanpa Ribet Excel",
    excerpt:
      "Gabungkan penjualan online dan kasir harian dalam satu catatan stok agar margin keuntungan usaha terlihat jelas setiap hari.",
    readTime: "5 menit baca",
    href: "/kasir-pos/laporan",
  },
];

export default function BlogPage() {
  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border border-slate-200 text-[#102850]">
            <BookOpen className="w-3.5 h-3.5 text-[#F07418]" />
            <span>Blog &amp; Wawasan UMKM</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#102850] tracking-tight">
            Panduan Praktis Bertumbuh Bersama hilsakarya.id
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-medium">
            Tips jualan online, operasional kasir harian, kontrol stok, dan
            strategi keuangan yang membumi untuk pelaku usaha lokal.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((post) => (
            <article
              key={post.title}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-[#C85605] font-extrabold">
                    {post.category}
                  </span>
                  <span className="text-slate-500 font-semibold">
                    {post.readTime}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
              <Link
                href={post.href}
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#102850] hover:text-[#F07418] transition-colors"
              >
                <span>Pelajari Fiturnya</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </PublicPageShell>
  );
}

