"use client";

import React, { useState } from "react";
import Link from "next/link";
import ScrollReveal from "@/components/landing/ScrollReveal";
import {
  ArrowRight,
  Barcode,
  CheckCircle2,
  ShoppingBag,
  TrendingUp,
  WifiOff,
} from "lucide-react";

const ACCENT_ORANGE = "#F07418";
const PRIMARY_NAVY = "#102850";

const STEPS = [
  {
    id: "setup",
    step: "01",
    shortTitle: "Setup Toko (2 Menit)",
    title: "Tambah Produk, Harga Modal & Barcode Sekaligus",
    description:
      "Masukkan nama produk, foto, harga jual, harga modal, dan stok awal. Langsung siap tampil di katalog online maupun mesin kasir.",
    bullets: [
      "Pilih mode Toko Online, Kasir POS, atau Keduanya",
      "Cetak stiker barcode & label harga langsung dari browser",
      "Link etalase toko (/s/nama-toko) langsung aktif",
    ],
    previewLabel: "Preview Dashboard Produk",
    previewItems: [
      { name: "Kopi Susu Gula Aren 250ml", meta: "SKU: KS-01 · Stok 48", value: "Rp 18.000" },
      { name: "Brownies Panggang Almond", meta: "SKU: BP-04 · Stok 22", value: "Rp 45.000" },
      { name: "Teh Tarik Botol 500ml", meta: "SKU: TT-02 · Stok 35", value: "Rp 15.000" },
    ],
    badgeText: "Siap Online & Kasir",
    icon: Barcode,
  },
  {
    id: "jualan",
    step: "02",
    shortTitle: "Jualan Online & Kasir",
    title: "Pelanggan Order Cepat, Kasir Tetap Jalan Tanpa Sinyal",
    description:
      "Pembeli pilih produk lewat form order & checkout rapi ke WhatsApp, sementara kasir di toko melayani transaksi cepat meski internet terputus.",
    bullets: [
      "Checkout 1-halaman ringan dibuka di HP pelanggan",
      "Kasir POS Offline-First: scan barcode & cetak struk tanpa lag",
      "Dukung pembayaran QRIS, Transfer Bank, Tunai & COD",
    ],
    previewLabel: "Simulasi Order & Kasir Live",
    previewItems: [
      { name: "Order Online #HK-1042", meta: "Via Katalog · Checkout WA", value: "Rp 81.000" },
      { name: "Kasir Toko #POS-089", meta: "Offline-First · Tunai", value: "Rp 54.000" },
      { name: "Order Online #HK-1043", meta: "Via Katalog · QRIS Lunas", value: "Rp 120.000" },
    ],
    badgeText: "Mode Offline Aktif · Auto-Sync",
    icon: ShoppingBag,
  },
  {
    id: "pantau",
    step: "03",
    shortTitle: "Pantau Stok & Untung",
    title: "Stok Terpotong & Rekap Untung-Rugi Otomatis",
    description:
      "Tidak perlu rekap nota manual tengah malam. Penjualan online dan kasir langsung menyatu jadi laporan omzet, HPP, dan laba bersih.",
    bullets: [
      "Stok berkurang otomatis dari setiap transaksi online & kasir",
      "Peringatan dini saat stok barang mulai menipis",
      "Pantau omzet, pengeluaran harian, dan laba bersih real-time",
    ],
    previewLabel: "Ringkasan Keuangan Hari Ini",
    previewItems: [
      { name: "Total Omzet (Online + Kasir)", meta: "34 transaksi tercatat", value: "Rp 2.480.000" },
      { name: "Estimasi Laba Bersih", meta: "Setelah HPP & operasional", value: "Rp 895.000" },
      { name: "Status Stok Aman", meta: "2 produk perlu restok", value: "96% Tersedia" },
    ],
    badgeText: "Sinkronisasi Real-Time",
    icon: TrendingUp,
  },
] as const;

export default function LandingFunnelPreview({
  primaryCtaHref,
}: {
  primaryCtaHref: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = STEPS[activeIdx];
  const ActiveIcon = active.icon;

  return (
    <section id="cara-kerja" className="py-16 sm:py-20 bg-[#F6F8FC] scroll-mt-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto space-y-2.5">
          <span
            className="text-xs font-extrabold uppercase tracking-widest"
            style={{ color: ACCENT_ORANGE }}
          >
            Alur Cepat 3 Langkah
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
            Dari Daftar Sampai Jualan &amp; Pantau Untung
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            Klik tiap langkah di bawah untuk melihat bagaimana hilsakarya.id
            merapikan alur order online dan kasir toko Anda.
          </p>
        </ScrollReveal>

        {/* Interactive Step Tabs */}
        <ScrollReveal delayMs={100} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {STEPS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`flex items-center gap-3.5 px-5 py-4 rounded-2xl text-left transition-all duration-300 cursor-pointer border ${
                  isSelected
                    ? "bg-[#102850] text-white border-[#102850] shadow-lg -translate-y-0.5"
                    : "bg-white text-slate-700 border-slate-200 hover:border-orange-300 hover:-translate-y-0.5"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#F07418] text-white"
                      : "bg-slate-100 text-[#102850]"
                  }`}
                >
                  {item.step}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold truncate">
                    {item.shortTitle}
                  </div>
                  <div
                    className={`text-[11px] font-medium ${
                      isSelected ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    Langkah {item.step}
                  </div>
                </div>
              </button>
            );
          })}
        </ScrollReveal>

        {/* Active Step Content + Lightweight UI Preview */}
        <ScrollReveal delayMs={160}>
          <div
            key={active.id}
            className="animate-hero-up bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-[#C85605] text-xs font-extrabold">
              <ActiveIcon className="w-3.5 h-3.5" />
              <span>Langkah {active.step}</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {active.title}
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed">
              {active.description}
            </p>

            <ul className="space-y-2.5 pt-1">
              {active.bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 text-sm font-semibold text-slate-700"
                >
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: ACCENT_ORANGE }}
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                href={primaryCtaHref}
                className="inline-flex items-center gap-2 text-sm font-extrabold hover:underline"
                style={{ color: PRIMARY_NAVY }}
              >
                <span>Coba Alur Ini Gratis Sekarang</span>
                <ArrowRight className="w-4 h-4 text-[#F07418]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#0F2447] text-white p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-white/80">
                  {active.previewLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F07418]/20 text-[#FFB37A] text-[11px] font-bold">
                  {active.id === "jualan" && <WifiOff className="w-3 h-3" />}
                  {active.badgeText}
                </span>
              </div>

              <div className="space-y-2.5">
                {active.previewItems.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white/10 border border-white/10 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {row.name}
                      </div>
                      <div className="text-[11px] text-white/70 truncate">
                        {row.meta}
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-[#FFB37A] shrink-0">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

