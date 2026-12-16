import React from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, Phone, ShieldAlert } from "lucide-react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

const FAQS = [
  {
    q: "Apakah benar bisa mulai pakai hilsakarya.id secara gratis?",
    a: "Benar. Anda bisa mendaftar toko gratis, membuat katalog produk online, dan mencoba kasir POS tanpa biaya pendaftaran ataupun kartu kredit.",
  },
  {
    q: "Apakah kasir tetap bisa dipakai saat internet di toko mati?",
    a: "Ya. Kasir POS hilsakarya.id dibangun dengan arsitektur Offline-First sehingga transaksi tetap berjalan lancar dan akan otomatis sinkron begitu sinyal kembali.",
  },
  {
    q: "Apakah bisa dipakai di HP saja tanpa beli mesin kasir khusus?",
    a: "Bisa. Anda dapat menjalankan dashboard dan kasir langsung dari HP Android/iPhone maupun laptop, termasuk scan barcode memakai kamera HP.",
  },
  {
    q: "Bagaimana cara membedakan layanan resmi hilsakarya.id dari penipuan?",
    a: "Seluruh pendaftaran, verifikasi akun, dan bantuan resmi hanya dilakukan melalui website hilsakarya.id dan nomor hotline terverifikasi kami.",
  },
];

export default async function BantuanPage() {
  const config = await getLandingConfig();

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border border-slate-200 text-[#102850]">
            <HelpCircle className="w-3.5 h-3.5 text-[#F07418]" />
            <span>Help Center · Pusat Bantuan</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#102850] tracking-tight">
            Ada yang Bisa Kami Bantu?
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-medium">
            Temukan jawaban cepat seputar pendaftaran toko, penggunaan kasir
            offline, keamanan akun, atau hubungi tim layanan kami langsung.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-2"
              >
                <h2 className="text-base font-extrabold text-[#102850]">
                  {item.q}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/bantuan/anti-penipuan"
              className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 flex items-start gap-3.5 hover:shadow-sm transition-shadow"
            >
              <ShieldAlert className="w-6 h-6 text-[#F07418] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-[#102850]">
                  Pernyataan Resmi &amp; Anti-Penipuan
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Cek kanal resmi dan panduan keamanan mitra hilsakarya.id.
                </p>
              </div>
            </Link>

            <Link
              href="/tentang/kontak"
              className="rounded-2xl border border-slate-200 bg-[#102850] text-white p-5 flex items-start gap-3.5 hover:opacity-95 transition-opacity"
            >
              <Phone className="w-6 h-6 text-[#F07418] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold">
                  Hotline Resmi: {config.hotline}
                </div>
                <p className="text-xs text-white/80 mt-1 inline-flex items-center gap-1">
                  <span>Lihat alamat, jam operasional &amp; WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

