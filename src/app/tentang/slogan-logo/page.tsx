import React from "react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

const ACCENT_ORANGE = "#F07418";

export default async function TentangSloganLogoPage() {
  const config = await getLandingConfig();
  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      {/* Slogan Banner */}
      <section className="py-12 sm:py-16 bg-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.03] flex items-center justify-around"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <img
              key={i}
              src="/logo-mark.png"
              alt=""
              className="w-40 h-40 object-contain grayscale"
            />
          ))}
        </div>
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10 space-y-3">
          <h1
            className="text-lg sm:text-2xl font-extrabold uppercase tracking-wider"
            style={{ color: ACCENT_ORANGE }}
          >
            KARYA &amp; SOLUSI{" "}
            <span className="mx-1" style={{ color: primaryColor }}>
              ♥
            </span>{" "}
            UNTUK UMKM INDONESIA
            <span
              className="block mt-0.5 lowercase"
              style={{ color: primaryColor }}
            >
              {config.platformName.toLowerCase()}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
            Kami percaya setiap pelaku usaha berhak punya toko online dan
            pencatatan kasir yang rapi tanpa harus ribet urusan teknis.{" "}
            {config.platformName} hadir menemani langkah usaha lokal agar siap
            tumbuh lebih besar.
          </p>
        </div>
      </section>

      {/* Full-Bleed Slanted Brand Profile & 3D Mascot */}
      <section className="relative bg-white overflow-hidden">
        <div className="w-full relative pt-6 lg:pt-10">
          <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-20 pt-4 pb-14 lg:pb-24 min-h-[500px] lg:min-h-[600px] grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 flex justify-center lg:pr-8 -mt-4 lg:-mt-10 pb-4 lg:pb-0">
              <img
                src="/mascot-hero.png"
                alt={config.platformName}
                className="w-72 h-72 sm:w-96 sm:h-96 lg:w-[440px] lg:h-[440px] object-contain drop-shadow-2xl"
              />
            </div>

            <div className="lg:col-span-6 lg:pl-8 space-y-5">
              <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-900 leading-[1.1] tracking-tight">
                Kenalan dengan
                <span className="block text-[#102850]">hilsakarya.id</span>
              </h2>
              <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-700 leading-relaxed pt-3">
                <p>
                  <span className="font-extrabold text-slate-900">
                    Nama Brand |
                  </span>{" "}
                  hilsakarya.id (hilsakarya.id group)
                </p>
                <p>
                  <span className="font-extrabold text-slate-900">
                    Rekam Jejak |
                  </span>{" "}
                  Riset lapangan &amp; pengembangan 2022–2026, resmi hadir di
                  2026
                </p>
                <p>
                  <span className="font-extrabold text-slate-900">
                    Fokus Layanan |
                  </span>{" "}
                  Aplikasi Toko Online &amp; Kasir Digital untuk UMKM &amp;
                  Retail
                </p>
                <p>
                  <span className="font-extrabold text-slate-900">
                    Semboyan |
                  </span>{" "}
                  Karya &amp; Solusi untuk Kemajuan Usaha Lokal Indonesia
                </p>
                <p>
                  <span className="font-extrabold text-slate-900">
                    Makna Logo |
                  </span>{" "}
                  Burung biru navy melambangkan kepercayaan dan ketangguhan;
                  sayap jingga melambangkan kecepatan, inovasi, dan semangat
                  tumbuh bersama pelaku usaha.
                </p>
                <p>
                  <span className="font-extrabold text-slate-900">
                    Tujuan Kami |
                  </span>{" "}
                  Membantu pemilik usaha berjualan online lewat katalog yang
                  rapi sekaligus melayani pembeli di toko dengan kasir cepat,
                  stok terpantau, dan laporan untung-rugi yang jelas.
                </p>
              </div>
            </div>
          </div>

          <div
            data-dark-surface="true"
            className="hidden lg:block absolute left-0 bottom-0 w-[49%] h-[84%] z-10 overflow-hidden rounded-tr-[5.5rem]"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, #1B3B6F 100%)`,
              transform: "skewY(5deg)",
              transformOrigin: "bottom left",
            }}
          >
            <div
              className="h-full flex items-center justify-center pb-24"
              style={{ transform: "skewY(-5deg)" }}
            >
              <span
                aria-hidden="true"
                className="text-7xl xl:text-[6.5rem] font-extrabold tracking-tighter text-white/10 select-none lowercase"
              >
                hilsakarya.id
              </span>
            </div>
          </div>

          <div className="w-full relative z-20 grid grid-cols-1 lg:grid-cols-12">
            <div
              className="lg:col-span-6 px-6 py-8 sm:px-12 text-white"
              style={{ backgroundColor: "rgba(11, 29, 58, 0.9)" }}
            >
              <div className="max-w-lg ml-auto space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-[#F07418]">
                  &ldquo;Karya &amp; Solusi Digital&rdquo;
                </p>
                <p className="text-lg sm:text-xl font-extrabold leading-snug">
                  &ldquo;Setiap pelaku usaha berhak punya toko online dan kasir
                  digital yang rapi, cepat, dan mudah dipakai.&rdquo;
                </p>
              </div>
            </div>
            <div className="lg:col-span-6 bg-slate-200/80 px-6 py-8 sm:px-12 flex items-center">
              <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-md">
                Satu aplikasi terpadu untuk katalog online, kasir harian di
                toko, kontrol stok, dan laporan keuangan usaha Anda.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

