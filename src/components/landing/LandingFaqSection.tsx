"use client";

import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import ScrollReveal from "@/components/landing/ScrollReveal";

const FAQ_ITEMS = [
  {
    q: "Apa itu hilsakarya.id?",
    a: "hilsakarya.id adalah aplikasi berbasis web & PWA terpadu untuk UMKM dan pebisnis online Indonesia — menggabungkan Toko Online (Store Builder, Form Order Cepat, Logistik & COD, Automation WA/Email) dengan Kasir POS Offline-First, kontrol stok, dan laporan untung-rugi otomatis.",
  },
  {
    q: 'Apa maksud dari jumlah "Produk" pada pilihan paket harga?',
    a: "Jumlah produk adalah batas katalog SKU aktif yang dapat Anda tampilkan di etalase online maupun daftar barang kasir. Pada paket Business dan Enterprise, Anda dapat menambahkan produk tanpa batas (Unlimited).",
  },
  {
    q: 'Apa maksud dari jumlah "Order / Bulan" pada pilihan paket harga?',
    a: "Quota order adalah batas pencatatan transaksi bulanan dari gabungan toko online dan kasir POS. Semua data riwayat pesanan tetap aman tersimpan di dashboard Anda.",
  },
  {
    q: 'Apa maksud dari jumlah "Team Member" pada pilihan paket harga?',
    a: "Team Member adalah jumlah staf CS (Customer Service Rotator) dan petugas kasir (dengan PIN perangkat) yang dapat membantu mengelola pesanan serta melayani transaksi harian di toko Anda.",
  },
  {
    q: "Bagaimana keamanan API Key untuk integrasi Pembayaran, Ekspedisi, dan WhatsApp?",
    a: "Seluruh kredensial dan API Key pihak ketiga (Midtrans, Xendit, Biteship, RajaOngkir, Fonnte, Wablas, Zenziva, Resend, Meta/TikTok CAPI) disimpan dan dijalankan 100% di sisi server (.env) sehingga tidak pernah terekspos ke browser atau frontend.",
  },
  {
    q: "Apakah bisnis saya cocok menggunakan hilsakarya.id?",
    a: "Sangat cocok untuk toko online (fashion, skincare, herbal, kuliner), kedai minuman, warung modern, hingga toko retail fisik yang ingin menyatukan stok, pengiriman COD, dan kasir harian dalam satu sistem.",
  },
  {
    q: "Saya masih pemula (newbie), apakah mudah menggunakan hilsakarya.id?",
    a: "Sangat mudah. Anda bisa mulai gratis tanpa kartu kredit, ikuti alur 3 langkah (daftar, tambah produk, bagikan link / buka kasir), dan tim layanan kami siap membantu melalui Help Center maupun WhatsApp resmi.",
  },
];

export default function LandingFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-20 bg-white">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
        <ScrollReveal className="text-center space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
            FAQ
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
            Pertanyaan Umum (FAQ)
          </h2>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full py-4 text-left flex items-center gap-3 group cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? "rotate-90 text-[#F07418]"
                          : "text-[#102850] group-hover:text-[#F07418]"
                      }`}
                    />
                    <span
                      className={`text-sm sm:text-base font-bold transition-colors ${
                        isOpen
                          ? "text-[#102850]"
                          : "text-slate-700 group-hover:text-[#102850]"
                      }`}
                    >
                      {item.q}
                    </span>
                  </button>

                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{
                      gridTemplateRows: isOpen ? "1fr" : "0fr",
                      opacity: isOpen ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <p className="pl-7 pb-4 pr-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

