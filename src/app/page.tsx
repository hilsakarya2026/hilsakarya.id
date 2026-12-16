import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  ShoppingBag,
  Sparkles,
  Store,
  XCircle,
} from "lucide-react";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig, getShowcaseData } from "@/lib/landing";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingFunnelPreview from "@/components/landing/LandingFunnelPreview";
import LandingFeaturesShowcase from "@/components/landing/LandingFeaturesShowcase";
import LandingPricingSection from "@/components/landing/LandingPricingSection";
import LandingFaqSection from "@/components/landing/LandingFaqSection";
import HeroImageCarousel from "@/components/landing/HeroImageCarousel";
import ScrollReveal from "@/components/landing/ScrollReveal";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";
import { InitialSplashLoader } from "@/components/landing/BirdLoading";
import { FloatingMascotQr } from "@/components/landing/MixueSectionsClient";

export const dynamic = "force-dynamic";

const ACCENT_ORANGE = "#F07418";

const PROBLEM_SOLUTIONS = [
  {
    badge: "Toko Online",
    problem: "Order & chat WhatsApp berantakan, sering salah kirim varian",
    solutionTitle: "Katalog & Form Order Cepat ke WA",
    solutionDesc:
      "Bagikan 1 link etalase ke IG, TikTok & WA. Pembeli pilih sendiri produknya, nota pesanan langsung masuk rapi ke dashboard.",
    href: "/toko-online",
  },
  {
    badge: "Kasir POS",
    problem: "Internet putus saat toko ramai, antrean kasir langsung macet",
    solutionTitle: "Kasir Offline-First & Scan Barcode",
    solutionDesc:
      "Tetap bisa scan barang, hitung kembalian, dan cetak struk meski tanpa sinyal. Data otomatis sinkron saat online lagi.",
    href: "/kasir-pos",
  },
  {
    badge: "Stok & Keuangan",
    problem: "Stok sering selisih, akhir bulan bingung untung bersihnya berapa",
    solutionTitle: "Stok & Rekap Untung-Rugi Otomatis",
    solutionDesc:
      "Penjualan online dan kasir menyatu otomatis. Pantau stok menipis, catat pengeluaran, dan cek laba bersih real-time.",
    href: "/kasir-pos/laporan",
  },
];

export default async function HomePage() {
  const [session, config, showcase] = await Promise.all([
    getSafeSession(),
    getLandingConfig(),
    getShowcaseData(),
  ]);

  const userRole = session?.user?.role ?? null;

  if (config.maintenanceMode && userRole !== "ADMIN") {
    return (
      <MaintenanceScreen
        platformName={config.platformName}
        message={config.maintenanceMessage}
        hotline={config.hotline}
        whatsappUrl={config.whatsappUrl}
      />
    );
  }

  const primaryColor = config.primaryColor || "#102850";

  const primaryCtaHref =
    userRole === "ADMIN"
      ? "/master-admin"
      : userRole === "STAFF"
      ? "/pos"
      : userRole === "MERCHANT"
      ? "/dashboard"
      : "/register";

  const valueHighlights =
    showcase.metrics.activeStoreCount >= 50 &&
    showcase.metrics.totalOrderCount >= 200
      ? [
          {
            label: "Toko & Kasir Aktif",
            value: `${showcase.metrics.activeStoreCount.toLocaleString("id-ID")}+`,
            sub: "Terverifikasi",
          },
          {
            label: "Produk Katalog",
            value: `${showcase.metrics.activeProductCount.toLocaleString("id-ID")}+`,
            sub: "Siap transaksi",
          },
          {
            label: "Transaksi Tercatat",
            value: `${showcase.metrics.totalOrderCount.toLocaleString("id-ID")}+`,
            sub: "Online & POS",
          },
          {
            label: "Jangkauan",
            value: "38 Provinsi",
            sub: "Seluruh Indonesia",
          },
        ]
      : [
          {
            label: "Sinkronisasi",
            value: "Real-Time",
            sub: "Online & Kasir POS",
          },
          {
            label: "Kasir Toko",
            value: "Offline-First",
            sub: "Jalan tanpa sinyal",
          },
          {
            label: "Laporan Usaha",
            value: "Otomatis",
            sub: "Stok & laba bersih",
          },
          {
            label: "Biaya Mulai",
            value: "Gratis",
            sub: "Tanpa kartu kredit",
          },
        ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <InitialSplashLoader
        platformName={config.platformName}
        primaryColor={primaryColor}
        officialStatementTitle={config.officialStatementTitle}
        officialStatementBody={config.officialStatementBody}
        hotline={config.hotline}
      />

      <LandingNavbar
        platformName={config.platformName}
        primaryColor={primaryColor}
        hotline={config.hotline}
        userRole={userRole}
      />

      <main className="flex-1">
        {/* 1. LOCKED FULLSCREEN HALF-ORANGE BLENDED HERO + NAVY STATEMENT STRIP (Exact 100% Zoom Viewport) */}
        <section className="relative overflow-hidden lg:h-[calc(100svh-70px)] lg:min-h-[580px] lg:max-h-[960px] flex flex-col">
          {/* Top Full-Bleed Half-Orange + Blended Hero Photo */}
          <div
            data-dark-surface="true"
            className="relative flex-1 flex items-center overflow-hidden"
            style={{
              background:
                "linear-gradient(90deg, #E2650C 0%, #F07418 36%, #F07418 100%)",
            }}
          >
            {/* Desktop Full-Bleed Right Carousel (Auto-sliding with smooth crossfade + Ken Burns zoom) */}
            <HeroImageCarousel
              primaryImageUrl={config.heroImageUrl}
              platformName={config.platformName}
              primaryColor={primaryColor}
              variant="desktop"
            />

            {/* Soft Radial Glow Accent Behind Headline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: "#FFD6B0" }}
            />

            {/* Hero Copy & CTAs (Smooth PowerPoint Morph on Refresh) */}
            <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-12 lg:py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4 lg:space-y-5">
                  <ScrollReveal playOnMount delayMs={40}>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/15 backdrop-blur-md border border-white/25 text-white shadow-2xs">
                      <Sparkles className="w-3.5 h-3.5 text-[#FFE0B5]" />
                      <span>Karya &amp; Solusi · Toko Online + Kasir UMKM</span>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal playOnMount delayMs={140}>
                    <h1 className="text-3xl sm:text-5xl lg:text-[clamp(2.2rem,3.1vw,3.15rem)] font-extrabold text-white leading-[1.1] tracking-tight drop-shadow-[0_2px_12px_rgba(16,40,80,0.14)]">
                      {config.heroTitle}
                    </h1>
                  </ScrollReveal>

                  <ScrollReveal playOnMount delayMs={250}>
                    <p className="text-sm sm:text-base lg:text-[15.5px] text-white/95 max-w-md leading-relaxed font-medium">
                      {config.heroSubtitle}
                    </p>
                  </ScrollReveal>

                  <ScrollReveal playOnMount delayMs={360}>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={primaryCtaHref}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-[15px] font-extrabold bg-white text-[#102850] shadow-[0_14px_30px_-8px_rgba(16,40,80,0.35)] hover:bg-slate-50 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300"
                      >
                        <span>
                          {session?.user
                            ? "Buka Dashboard Saya"
                            : "Daftar Toko Gratis"}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#F07418]" />
                      </Link>

                      <a
                        href="#cara-kerja"
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm sm:text-[15px] font-extrabold text-white bg-white/12 backdrop-blur-md border border-white/35 hover:bg-white/20 hover:-translate-y-0.5 transition-all duration-300"
                      >
                        <PlayCircle className="w-4 h-4 text-white" />
                        <span>Lihat Cara Kerja</span>
                      </a>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal playOnMount delayMs={460}>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs font-bold text-white/90">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE0B5]" />
                        Mulai Rp 0
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE0B5]" />
                        Siap QRIS, Transfer &amp; COD
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE0B5]" />
                        Bisa di HP &amp; Laptop
                      </span>
                    </div>
                  </ScrollReveal>
                </div>

                {/* Mobile / Tablet Auto-Sliding Carousel */}
                <ScrollReveal playOnMount delayMs={220}>
                  <HeroImageCarousel
                    primaryImageUrl={config.heroImageUrl}
                    platformName={config.platformName}
                    primaryColor={primaryColor}
                    variant="mobile"
                  />
                </ScrollReveal>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Navy Statement Strip (Locked Cleanly Inside 100% Zoom Viewport) */}
          <div
            data-dark-surface="true"
            className="relative z-10 shrink-0 text-white py-5 sm:py-6 lg:py-7 px-5 sm:px-8"
            style={{ backgroundColor: primaryColor }}
          >
            <ScrollReveal
              playOnMount
              delayMs={540}
              className="max-w-4xl mx-auto text-center"
            >
              <p className="text-sm sm:text-base lg:text-lg font-medium text-white/95 leading-relaxed">
                <span className="font-extrabold text-white">
                  {config.platformName}
                </span>{" "}
                adalah aplikasi Toko Online &amp; Kasir POS offline-first yang
                membantu UMKM Indonesia{" "}
                <span className="font-extrabold text-[#F07418]">
                  #KaryaDanSolusi
                </span>{" "}
                lebih rapi, cepat, dan terukur.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* 1B. 4-PILLAR VALUE STRIP (Cleanly Below the Locked First Viewport) */}
        <section className="py-8 sm:py-10 bg-[#F6F8FC] border-b border-slate-200/70">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {valueHighlights.map((stat, idx) => (
                <ScrollReveal key={stat.label} delayMs={idx * 70}>
                  <div className="rounded-2xl bg-white border border-slate-200/80 px-5 py-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-center">
                    <div className="text-xs font-bold text-slate-500">
                      {stat.label}
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-extrabold tracking-tight mt-0.5"
                      style={{
                        color: idx % 2 === 0 ? ACCENT_ORANGE : primaryColor,
                      }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {stat.sub}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 2. FITUR LENGKAP ALA DIRECT-RESPONSE FUNNEL (4-Step Flow, Core System, Automation, Scale, Partners & Integrations) */}
        <LandingFeaturesShowcase />

        {/* 3. BLOK "KENAPA HARUS PAKAI HILSAKARYA.ID" (Masalah vs Solusi Ringkas) */}
        <section id="kenapa" className="py-16 sm:py-20 bg-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <ScrollReveal className="text-center max-w-2xl mx-auto space-y-2.5">
              <span
                className="text-xs font-extrabold uppercase tracking-widest"
                style={{ color: ACCENT_ORANGE }}
              >
                Kenapa hilsakarya.id?
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
                Bereskan Masalah Harian Penjual Online &amp; Toko Fisik
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-medium">
                Tidak perlu ganti-ganti aplikasi. Semua pencatatan jualan dan
                stok berjalan serempak di satu tempat.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROBLEM_SOLUTIONS.map((item, idx) => (
                <ScrollReveal key={item.solutionTitle} delayMs={idx * 100}>
                  <div className="h-full rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-orange-50 text-[#C85605] border border-orange-200/70">
                        {item.badge}
                      </span>

                      <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start gap-2.5">
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                          {item.problem}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#F07418] shrink-0 mt-1" />
                          <h3 className="text-base font-extrabold text-[#102850] leading-snug">
                            {item.solutionTitle}
                          </h3>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed pl-6">
                          {item.solutionDesc}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#102850] hover:text-[#F07418] transition-colors pl-6"
                    >
                      <span>Lihat detail fitur</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. BLOK INTERAKTIF ALUR CEPAT 3 LANGKAH (Funnel Preview) */}
        <LandingFunnelPreview primaryCtaHref={primaryCtaHref} />

        {/* 5. PAKET HARGA INTERAKTIF (Bulanan / Tahunan) */}
        <LandingPricingSection primaryColor={primaryColor} />

        {/* 6. SHOWCASE ETALASE / TOKO NYATA (Max 3 Stores + 4 Products) */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span
                  className="text-xs font-extrabold uppercase tracking-widest"
                  style={{ color: ACCENT_ORANGE }}
                >
                  Etalase Merchant Pilihan
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
                  Contoh Toko &amp; Produk Nyata
                </h2>
              </div>
              <Link
                href="/etalase"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white shadow-xs hover:-translate-y-0.5 hover:opacity-95 transition-all duration-300 shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <span>Jelajahi Semua Etalase</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </ScrollReveal>

            {showcase.stores.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {showcase.stores.slice(0, 3).map((store, idx) => (
                  <ScrollReveal key={store.id} delayMs={idx * 90}>
                    <Link
                      href={`/s/${store.slug}`}
                      className="group h-full rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                    >
                      <div
                        className="h-28 relative overflow-hidden flex items-center justify-center"
                        style={{
                          background: store.bannerUrl
                            ? store.themeColor || primaryColor
                            : `linear-gradient(135deg, ${store.themeColor || primaryColor} 0%, #1B3B6F 100%)`,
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
                                className="w-11 h-11 rounded-2xl object-cover bg-white p-1 shadow-md"
                              />
                            ) : (
                              <span className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                                <Store className="w-5 h-5 text-white" />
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
                            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#F07418] transition-colors truncate">
                              {store.name}
                            </h3>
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
                            Kunjungi Toko{" "}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            )}

            {showcase.products.length > 0 && (
              <div className="space-y-4">
                <ScrollReveal className="flex items-center justify-between">
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Produk Pilihan Lintas Toko
                  </h3>
                  <Link
                    href="/etalase/produk"
                    className="text-xs font-extrabold text-[#F07418] hover:underline"
                  >
                    Lihat Semua Produk &rarr;
                  </Link>
                </ScrollReveal>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {showcase.products.slice(0, 4).map((product, idx) => (
                    <ScrollReveal key={product.id} delayMs={idx * 70}>
                      <Link
                        href={`/s/${product.store.slug}`}
                        className="group h-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col"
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
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 7. PERTANYAAN UMUM (FAQ ACCORDION) */}
        <LandingFaqSection />

        {/* 8. FINAL CTA BANNER (With Proportional Floating Mascot Accent) */}
        <section
          data-dark-surface="true"
          className="relative py-14 sm:py-18 overflow-hidden text-white"
          style={{
            background: `linear-gradient(135deg, ${primaryColor} 0%, #1B3B6F 100%)`,
          }}
        >
          <ScrollReveal
            direction="scale"
            className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left max-w-2xl">
              <img
                src="/mascot-hero.png"
                alt={config.platformName}
                className="animate-subtle-float w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0 drop-shadow-xl"
              />
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Siap Rapikan Toko Online &amp; Kasir Usahamu?
                </h2>
                <p className="text-sm sm:text-base text-white/90 font-medium leading-relaxed">
                  Daftar gratis dalam 2 menit — kelola katalog online, kasir
                  offline-first, stok barang, dan laporan laba bersama
                  hilsakarya.id.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href={primaryCtaHref}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-sm sm:text-base font-extrabold text-white shadow-xl hover:-translate-y-0.5 hover:opacity-95 active:scale-[0.98] transition-all duration-300"
                style={{
                  backgroundColor: ACCENT_ORANGE,
                  boxShadow: "0 12px 28px -6px rgba(240, 116, 24, 0.55)",
                }}
              >
                <span>
                  {session?.user ? "Buka Dashboard" : "Daftar Toko Gratis"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <FloatingMascotQr
        platformName={config.platformName}
        hotline={config.hotline}
        primaryColor={primaryColor}
        whatsappUrl={config.whatsappUrl}
      />

      <LandingFooter config={config} primaryColor={primaryColor} />
    </div>
  );
}
