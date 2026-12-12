import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  MessageCircle,
  Music2,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig, getShowcaseData } from "@/lib/landing";
import LandingNavbar from "@/components/landing/LandingNavbar";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";
import { InitialSplashLoader } from "@/components/landing/BirdLoading";
import {
  CultureSection,
  EcosystemCarouselSection,
  FloatingMascotQr,
  MilestoneTimelineSection,
  QrCodeCard,
} from "@/components/landing/MixueSectionsClient";

export const dynamic = "force-dynamic";

const ACCENT_ORANGE = "#F07418";

const MAP_PINS = [
  { x: 640, y: 205 },
  { x: 695, y: 175 },
  { x: 745, y: 215 },
  { x: 715, y: 255 },
  { x: 665, y: 245 },
  { x: 690, y: 295 },
  { x: 745, y: 315 },
  { x: 785, y: 270 },
  { x: 825, y: 310 },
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
  const secondaryColor = config.secondaryColor || "#FFFFFF";
  const firstStoreSlug = showcase.stores[0]?.slug;

  const primaryCtaHref =
    userRole === "ADMIN"
      ? "/admin"
      : userRole === "STAFF"
      ? "/pos"
      : userRole === "MERCHANT"
      ? "/dashboard"
      : "/login";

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
        {/* 1. HERO + DOTTED MAP + FLOATING STATS CARD (Locked Above-the-Fold Proportion Across All Laptops at 100% Zoom) */}
        <section
          id="beranda"
          className="relative overflow-hidden pt-6 pb-10 sm:pt-8 sm:pb-12 lg:min-h-[calc(100svh-5rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-20"
          style={{
            background: `linear-gradient(180deg, ${secondaryColor} 0%, #FFFFFF 100%)`,
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 420"
            className="pointer-events-none absolute inset-x-0 top-4 w-full h-[420px] opacity-35"
            fill="none"
          >
            <defs>
              <pattern
                id="dot-grid"
                x="0"
                y="0"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1.7" fill="#CBD5E1" />
              </pattern>
            </defs>
            <path
              d="M90 110 Q160 75 235 100 Q270 120 250 165 Q215 205 160 200 Q115 185 90 110 Z M215 230 Q265 235 280 285 Q265 340 225 365 Q200 325 215 230 Z M435 90 Q535 70 630 85 Q750 85 835 125 Q865 170 810 215 Q745 245 675 230 Q625 260 565 240 Q515 290 485 325 Q450 285 445 235 Q410 190 435 90 Z M665 280 Q735 270 795 305 Q835 330 795 355 Q725 350 665 315 Z M800 330 Q865 320 890 365 Q850 395 795 375 Z"
              fill="url(#dot-grid)"
            />
            {MAP_PINS.map((pin, idx) => (
              <g key={idx}>
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r="14"
                  fill={ACCENT_ORANGE}
                  opacity="0.16"
                />
                <circle cx={pin.x} cy={pin.y} r="5.5" fill={ACCENT_ORANGE} />
              </g>
            ))}
          </svg>

          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border shadow-2xs"
                  style={{
                    color: primaryColor,
                    borderColor: `${primaryColor}22`,
                  }}
                >
                  <Sparkles
                    className="w-3.5 h-3.5"
                    style={{ color: ACCENT_ORANGE }}
                  />
                  <span>Karya &amp; Solusi · Etalase Digital Terpercaya</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[clamp(2.6rem,3.6vw,3.45rem)] font-extrabold text-slate-900 leading-[1.12] tracking-tight">
                  {config.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed font-medium">
                  {config.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href={session?.user ? primaryCtaHref : "/register"}
                    className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm sm:text-base font-extrabold text-white shadow-lg hover:opacity-95 active:scale-[0.99] transition-all"
                    style={{
                      backgroundColor: ACCENT_ORANGE,
                      boxShadow: "0 12px 24px -8px rgba(240, 116, 24, 0.45)",
                    }}
                  >
                    <span>
                      {session?.user ? "Buka Dashboard Saya" : "Daftar Toko Gratis"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href={session?.user ? "/pos" : "/login"}
                    className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm sm:text-base font-extrabold bg-white border-2 hover:bg-slate-50 transition-all"
                    style={{
                      color: primaryColor,
                      borderColor: `${primaryColor}30`,
                    }}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{session?.user ? "Buka Kasir POS" : "Masuk / Login"}</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative">
                  <div className="rounded-[2rem] p-3 bg-white shadow-xl border border-slate-100">
                    {config.heroImageUrl ? (
                      <img
                        src={config.heroImageUrl}
                        alt={config.platformName}
                        className="w-full h-64 sm:h-76 lg:h-[clamp(17.5rem,23vw,22rem)] object-cover rounded-[1.5rem]"
                      />
                    ) : (
                      <div
                        className="w-full h-72 sm:h-88 rounded-[1.5rem] flex items-center justify-center text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <Store className="w-16 h-16 opacity-90" />
                      </div>
                    )}
                  </div>

                  <div className="absolute -bottom-4 -left-2 sm:-left-6 bg-white rounded-2xl px-4 py-3 shadow-xl border border-slate-100 flex items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <BadgeCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Etalase Terverifikasi
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Siap QRIS, Transfer &amp; COD
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FLOATING WHITE CREDIBILITY STATS CARD (Value Highlights -> Auto-switches to Live DB Counts at Scale) */}
            <div className="mt-8 lg:mt-[clamp(2rem,3.5vh,3.25rem)] max-w-4xl mx-auto">
              <div className="bg-white/95 backdrop-blur-md rounded-3xl px-6 py-7 sm:px-10 sm:py-8 shadow-[0_20px_50px_-15px_rgba(16,40,80,0.12)] border border-slate-100">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  {(showcase.metrics.activeStoreCount >= 50 &&
                  showcase.metrics.totalOrderCount >= 200
                    ? [
                        {
                          label: "Toko & Kasir Aktif",
                          value: `${showcase.metrics.activeStoreCount.toLocaleString("id-ID")}+`,
                          sub: "Terverifikasi di platform",
                        },
                        {
                          label: "Produk Katalog",
                          value: `${showcase.metrics.activeProductCount.toLocaleString("id-ID")}+`,
                          sub: "Siap transaksi instan",
                        },
                        {
                          label: "Transaksi Tercatat",
                          value: `${showcase.metrics.totalOrderCount.toLocaleString("id-ID")}+`,
                          sub: "Online & Kasir POS",
                        },
                        {
                          label: "Jangkauan Nasional",
                          value: "38 Provinsi",
                          sub: "Seluruh Indonesia",
                        },
                      ]
                    : [
                        {
                          label: "Sinkronisasi Data",
                          value: "Real-Time",
                          sub: "Toko Online & Kasir POS",
                        },
                        {
                          label: "Kasir Lapangan",
                          value: "Offline-First",
                          sub: "Tetap jalan tanpa sinyal",
                        },
                        {
                          label: "Laporan Keuangan",
                          value: "Otomatis",
                          sub: "Omzet & laba bersih",
                        },
                        {
                          label: "Biaya Mulai",
                          value: "Gratis",
                          sub: "Siap 38 Provinsi",
                        },
                      ]
                  ).map((stat, idx) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-slate-800">
                        {stat.label}
                      </div>
                      <div
                        className="text-xl sm:text-3xl font-extrabold tracking-tight"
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
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1B. PROMO / KEUNGGULAN CARDS (Cleanly Below the First Viewport Fold) */}
        {config.promoCardsJson.length > 0 && (
          <section
            id="keunggulan"
            className="py-10 sm:py-14 bg-white scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {config.promoCardsJson.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col"
                >
                  <span className="self-start inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider mb-3 bg-orange-50 text-[#C85605] border border-orange-200/70">
                    {card.badge}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mb-1.5 leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2. EDITORIAL KISAH KAMI & 3 LANGKAH */}
        <section
          id="tentang-kami"
          className="py-16 sm:py-20 bg-white relative overflow-hidden"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <img
              src="/logo-mark.png"
              alt={config.platformName}
              className="w-16 h-16 object-contain mx-auto mb-3"
            />
            <div className="relative">
              <span
                aria-hidden="true"
                className="hidden sm:block text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 select-none lowercase"
              >
                {config.platformName}
              </span>
              <h2 className="sm:-mt-9 relative text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {config.aboutTitle}
              </h2>
            </div>

            <p className="mt-5 text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
              {config.aboutDescription}
            </p>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-5 text-left">
              {config.howItWorksJson.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50/80 rounded-3xl p-6 border border-slate-200/80 hover:border-orange-200 transition-colors"
                >
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-xs font-extrabold text-white mb-4 shadow-xs"
                    style={{
                      backgroundColor: idx === 1 ? ACCENT_ORANGE : primaryColor,
                    }}
                  >
                    {step.step}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE MILESTONE BANNER + YEAR TRACKING TIMELINE (Mixue Image 1) */}
        <MilestoneTimelineSection
          platformName={config.platformName}
          primaryColor={primaryColor}
          defaultImageUrl={config.aboutImageUrl}
        />

        {/* SLOGAN BANNER (Mixue Image 2 Top) */}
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
            <h3
              className="text-lg sm:text-xl font-extrabold uppercase tracking-wider"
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
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
              Kami percaya setiap pelaku usaha berhak punya toko online dan
              pencatatan kasir yang rapi tanpa harus ribet urusan teknis.{" "}
              {config.platformName} hadir menemani langkah usaha lokal agar siap
              tumbuh lebih besar.
            </p>
          </div>
        </section>

        {/* 4. FULL-BLEED SLANTED BRAND PROFILE / MASCOT SECTION (Mixue Image 2 Exact Proportion) */}
        <section id="brand-profile" className="relative bg-white overflow-hidden">
          <div className="w-full relative pt-8 lg:pt-12">
            {/* Top Row: Large 3D Flying Mascot + Bold Heading + Info */}
            <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-20 pt-4 pb-14 lg:pb-24 min-h-[520px] lg:min-h-[620px] grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
              {/* Large 3D Transparent Flying Mascot Positioned Like Snow King (Image 2) */}
              <div className="lg:col-span-6 flex justify-center lg:justify-center lg:pr-8 -mt-4 lg:-mt-10 pb-4 lg:pb-0">
                <img
                  src="/mascot-hero.png"
                  alt={config.platformName}
                  className="w-72 h-72 sm:w-96 sm:h-96 lg:w-[460px] lg:h-[460px] xl:w-[500px] xl:h-[500px] object-contain drop-shadow-2xl"
                />
              </div>

              {/* Right Identity Details */}
              <div className="lg:col-span-6 lg:pl-8 space-y-5">
                <h3 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-slate-900 leading-[1.1] tracking-tight">
                  Kenalan dengan
                  <span className="block text-[#102850]">hilsakarya.id</span>
                </h3>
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
                    Riset lapangan &amp; pengembangan 2022–2026, resmi hadir di 2026
                  </p>
                  <p>
                    <span className="font-extrabold text-slate-900">
                      Fokus Layanan |
                    </span>{" "}
                    Aplikasi Toko Online &amp; Kasir Digital untuk UMKM &amp; Retail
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

            {/* Large Slanted Left Navy Block Flush to Left Edge (Tall Sweeping Shape like Mixue Image 2) */}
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

            {/* Bottom Full-Bleed Split Quote Strip with Centered Semicircle Tab */}
            <div className="w-full relative z-20 grid grid-cols-1 lg:grid-cols-12">
              <div
                className="hidden lg:flex absolute -top-7 left-1/2 -translate-x-1/2 w-24 h-7 rounded-t-full bg-slate-300/75 items-center justify-center"
                aria-hidden="true"
              >
                <span className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-white rotate-90 translate-y-0.5" />
              </div>
              <div
                className="lg:col-span-6 px-6 py-8 sm:px-12 text-white"
                style={{ backgroundColor: "rgba(11, 29, 58, 0.9)" }}
              >
                <div className="max-w-lg ml-auto space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F07418]">
                    &ldquo;Karya &amp; Solusi Digital&rdquo;
                  </p>
                  <p className="text-lg sm:text-xl font-extrabold leading-snug">
                    &ldquo;Setiap pelaku usaha berhak punya toko online dan
                    kasir digital yang rapi, cepat, dan mudah dipakai.&rdquo;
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

        {/* 5. INTERACTIVE CULTURE GRID (Screenshot 1 — Hover Expand) */}
        <CultureSection
          platformName={config.platformName}
          primaryColor={primaryColor}
        />

        {/* 6. ECOSYSTEM CAROUSEL + R&D COPY (Screenshots 2 & 3) */}
        <EcosystemCarouselSection
          platformName={config.platformName}
          primaryColor={primaryColor}
        />

        {/* 7. CURATED SHOWCASE: MAX 3 FEATURED STORES + MAX 4 PRODUCTS IN 1 FULL ROW */}
        <section id="eksplor-toko" className="py-14 sm:py-18 bg-white scroll-mt-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span
                  className="text-xs font-extrabold uppercase tracking-widest"
                  style={{ color: ACCENT_ORANGE }}
                >
                  Etalase Merchant Pilihan
                </span>
                <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Toko &amp; Produk Unggulan
                </h2>
              </div>
              <Link
                href="/toko"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white shadow-xs hover:opacity-95"
                style={{ backgroundColor: primaryColor }}
              >
                <span>Jelajahi Semua Toko &amp; Produk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Max 3 Featured Stores */}
            {showcase.stores.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {showcase.stores.slice(0, 3).map((store) => (
                  <Link
                    key={store.id}
                    href={`/s/${store.slug}`}
                    className="group rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                  >
                    <div
                      className="h-28 relative overflow-hidden"
                      style={{ backgroundColor: store.themeColor || primaryColor }}
                    >
                      {store.bannerUrl && (
                        <img
                          src={store.bannerUrl}
                          alt={store.name}
                          className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                        />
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
                          Kunjungi Toko <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Max 4 Featured Products in 1 Full Row */}
            {showcase.products.length > 0 && (
              <div id="produk-pilihan" className="space-y-4 scroll-mt-24">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Produk Pilihan Lintas Toko
                  </h3>
                  <Link
                    href="/toko"
                    className="text-xs font-extrabold text-[#F07418] hover:underline"
                  >
                    Lihat Katalog Lengkap &rarr;
                  </Link>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {showcase.products.slice(0, 4).map((product) => (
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
              </div>
            )}
          </div>
        </section>

        {/* 8. CTA BANNER "Wujudkan Toko Impianmu" (Screenshots 3 & 4) */}
        <section
          data-dark-surface="true"
          className="relative py-16 sm:py-20 overflow-hidden bg-slate-950 text-white"
        >
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, ${primaryColor}EE 0%, ${primaryColor}B8 60%, #0F172AE0 100%)`,
            }}
          />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Siap Rapikan Toko Online &amp; Kasir Usahamu?
              </h2>
              <p className="text-sm sm:text-base text-white/90 font-medium">
                Mulai gratis sekarang — kelola katalog produk, kasir harian,
                stok barang, dan laporan keuangan usaha bersama hilsakarya.id.
              </p>
            </div>

            <Link
              href={primaryCtaHref}
              className="inline-flex items-center gap-3 px-7 py-4 rounded-full text-sm sm:text-base font-bold text-white shadow-xl hover:opacity-95 active:scale-[0.98] transition-all shrink-0"
              style={{
                backgroundColor: ACCENT_ORANGE,
                boxShadow: "0 12px 28px -6px rgba(240, 116, 24, 0.55)",
              }}
            >
              <span>Daftar Sekarang</span>
              <span className="w-6 h-6 rounded-full bg-white text-[#F07418] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </section>

        {/* 9. ANIMATED DRAMATIC WHITE-TO-NAVY WAVE TRANSITION INTO FOOTER (Mixue Image 2 Style) */}
        <div
          className="relative w-full overflow-hidden leading-none bg-white"
          style={{ height: "120px" }}
        >
          {/* Dramatic Sweeping Primary Navy Wave */}
          <div className="absolute inset-0 w-[200%] h-full animate-wave-slow">
            <svg
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                d="M0,55 C150,115 450,-5 600,55 C750,115 1050,-5 1200,55 L1200,120 L0,120 Z"
                fill={primaryColor}
              />
            </svg>
          </div>
        </div>
      </main>

      {/* FLOATING BOTTOM-RIGHT BIRD MASCOT WITH HOVER WHATSAPP QR */}
      <FloatingMascotQr
        platformName={config.platformName}
        hotline={config.hotline}
        primaryColor={primaryColor}
        whatsappUrl={config.whatsappUrl}
      />

      {/* 10. MIXUE-INSPIRED CORPORATE FOOTER WITH WA, IG & TIKTOK QR CODES (Screenshots 4, 5, 6) */}
      <footer
        id="kontak"
        data-dark-surface="true"
        className="relative overflow-hidden text-white pt-10 pb-12"
        style={{ backgroundColor: primaryColor }}
      >
        {/* Subtle Background Watermark Marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] flex flex-wrap items-center justify-around gap-12"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <img
              key={idx}
              src="/logo-mark.png"
              alt=""
              className="w-56 h-56 object-contain grayscale invert"
            />
          ))}
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          {/* Top Centered Logo + Divider + Hotline (Mixue Image 2 Style) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-9">
            <div className="inline-flex items-center gap-3.5">
              <img
                src="/logo-mark-dark.png"
                alt={config.platformName}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md"
              />
              <div className="text-left leading-none">
                <div className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                  {config.platformName.replace(/\.id$/i, "").toUpperCase()}
                  <span className="text-lg sm:text-2xl font-bold text-[#F07418]">
                    .ID
                  </span>
                </div>
                <div className="text-[10px] sm:text-xs font-bold tracking-[0.22em] text-white/85 mt-1 uppercase">
                  KARYA &amp; SOLUSI
                </div>
              </div>
            </div>

            <div className="hidden sm:block w-px h-14 bg-white/35" />

            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-white/85">
                Miliki Toko {config.platformName}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-0.5">
                {config.hotline}
              </div>
            </div>
          </div>

          {/* Operational Hours, Address & Official Verification Notice */}
          <div className="space-y-4 text-xs sm:text-sm text-white/90 max-w-2xl mx-auto leading-relaxed">
            <div>
              <div className="font-bold text-white">
                Jam Operasional Layanan
              </div>
              <div>{config.operationalHours}</div>
            </div>

            <div>
              <div className="font-bold text-white">Alamat Kantor Pusat</div>
              <div>{config.headOfficeAddress}</div>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-xs text-white/90">
              <div className="font-extrabold text-[#F07418] mb-1 flex items-center justify-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>{config.officialStatementTitle}</span>
              </div>
              <p>{config.officialStatementBody}</p>
            </div>
          </div>

          {/* 3 QR Code Cards: WhatsApp, Instagram & TikTok (CMS-Driven Links) */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            <QrCodeCard
              label="WhatsApp"
              href={config.whatsappUrl || "#kontak"}
              accentColor="#16A34A"
              qrImageSrc="/qr-whatsapp.png"
              icon={<MessageCircle className="w-3.5 h-3.5" />}
            />
            <QrCodeCard
              label="Instagram"
              href={config.instagramUrl || "#kontak"}
              accentColor="#E1306C"
              icon={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              }
            />
            <QrCodeCard
              label="TikTok"
              href={config.tiktokUrl || "#kontak"}
              accentColor={primaryColor}
              icon={<Music2 className="w-3.5 h-3.5" />}
            />
          </div>
        </div>
      </footer>

      {/* Bottom White Copyright Strip (Screenshots 5 & 6) */}
      <div className="bg-white py-3.5 text-center text-[11px] sm:text-xs font-medium text-slate-600 border-t border-slate-100">
        {config.copyrightText}
      </div>
    </div>
  );
}
