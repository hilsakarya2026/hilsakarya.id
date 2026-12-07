import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock,
  ExternalLink,
  PhoneCall,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { auth } from "@/auth";
import { getLandingConfig, getShowcaseData } from "@/lib/landing";
import { formatRupiah } from "@/lib/format";
import LandingNavbar from "@/components/landing/LandingNavbar";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, config, showcase] = await Promise.all([
    auth(),
    getLandingConfig(),
    getShowcaseData(),
  ]);

  const userRole = session?.user?.role ?? null;
  const primaryColor = config.primaryColor;
  const secondaryColor = config.secondaryColor;
  const firstStoreSlug = showcase.stores[0]?.slug;

  const primaryCtaHref =
    userRole === "MASTER_ADMIN"
      ? "/master-admin"
      : userRole === "STORE_OWNER"
      ? "/dashboard"
      : "/login";

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <LandingNavbar
        platformName={config.platformName}
        logoUrl={config.logoUrl}
        primaryColor={primaryColor}
        userRole={userRole}
      />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          id="beranda"
          className="relative overflow-hidden py-14 sm:py-20 lg:py-24"
          style={{
            background: `linear-gradient(135deg, ${secondaryColor} 0%, #FFFFFF 55%, ${secondaryColor} 100%)`,
          }}
        >
          {/* Decorative brand circles */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: primaryColor }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: primaryColor }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border shadow-xs"
                  style={{
                    color: primaryColor,
                    borderColor: `${primaryColor}33`,
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Official Retail & Link-in-Bio SaaS Platform</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-900 leading-[1.12] tracking-tight">
                  {config.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                  {config.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={primaryCtaHref}
                    className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full text-sm sm:text-base font-bold text-white shadow-xl hover:opacity-95 active:scale-[0.99] transition-all"
                    style={{
                      backgroundColor: primaryColor,
                      boxShadow: `0 14px 28px -8px ${primaryColor}55`,
                    }}
                  >
                    <span>{config.heroCtaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href={firstStoreSlug ? `/s/${firstStoreSlug}` : "#eksplor-toko"}
                    className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm sm:text-base font-bold bg-white border-2 hover:bg-slate-50 transition-all"
                    style={{
                      color: primaryColor,
                      borderColor: `${primaryColor}40`,
                    }}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{config.heroSecondaryCtaText}</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative">
                  <div
                    className="rounded-[2rem] p-3 bg-white shadow-2xl border border-red-100"
                    style={{
                      boxShadow: `0 25px 50px -12px ${primaryColor}22`,
                    }}
                  >
                    {config.heroImageUrl ? (
                      <img
                        src={config.heroImageUrl}
                        alt={config.platformName}
                        className="w-full h-72 sm:h-96 object-cover rounded-[1.5rem]"
                      />
                    ) : (
                      <div
                        className="w-full h-72 sm:h-96 rounded-[1.5rem] flex items-center justify-center text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <Store className="w-20 h-20 opacity-90" />
                      </div>
                    )}
                  </div>

                  {/* Floating Trust Badge */}
                  <div className="absolute -bottom-5 -left-2 sm:-left-6 bg-white rounded-2xl px-4 py-3 shadow-xl border border-red-100 flex items-center gap-3">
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
                        Siap QRIS, Transfer & COD
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PROMO / HIGHLIGHT CARDS */}
            {config.promoCardsJson.length > 0 && (
              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-5">
                {config.promoCardsJson.map((card, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-3xl p-6 border border-red-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <span
                      className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider mb-3"
                      style={{
                        backgroundColor: `${primaryColor}14`,
                        color: primaryColor,
                      }}
                    >
                      {card.badge}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CREDIBILITY COUNTER STRIP */}
        <section
          className="py-10 text-white"
          style={{ backgroundColor: primaryColor }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              {config.statsJson.map((stat, idx) => (
                <div key={idx} className="px-2">
                  <div className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-white/90">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED STORES & PRODUCTS SHOWCASE */}
        <section id="eksplor-toko" className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span
                  className="text-xs font-extrabold uppercase tracking-widest"
                  style={{ color: primaryColor }}
                >
                  Etalase Merchant Pilihan
                </span>
                <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Eksplor Toko & Produk Terverifikasi
                </h2>
              </div>
              <Link
                href={primaryCtaHref}
                className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                style={{ color: primaryColor }}
              >
                <span>Daftarkan Toko Anda</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {showcase.stores.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {showcase.stores.map((store) => (
                  <Link
                    key={store.id}
                    href={`/s/${store.slug}`}
                    className="group bg-white rounded-3xl border border-slate-200 hover:border-red-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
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
                    </div>
                    <div className="p-5 pt-0 flex-1 flex flex-col">
                      <div className="flex items-end justify-between -mt-8 mb-3 relative z-10">
                        <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-md border border-slate-100 overflow-hidden">
                          {store.logoUrl ? (
                            <img
                              src={store.logoUrl}
                              alt={store.name}
                              className="w-full h-full object-cover rounded-xl"
                            />
                          ) : (
                            <div
                              className="w-full h-full rounded-xl flex items-center justify-center text-white font-bold text-lg"
                              style={{ backgroundColor: store.themeColor }}
                            >
                              {store.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                          {store._count.products} Produk
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-red-600 transition-colors truncate">
                          {store.name}
                        </h3>
                        {store.isVerified && (
                          <BadgeCheck
                            className="w-5 h-5 shrink-0 text-sky-500"
                            aria-label="Verified Merchant"
                          />
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-400 mb-2">
                        /s/{store.slug}
                      </p>
                      <p className="text-sm text-slate-600 line-clamp-2 flex-1">
                        {store.bio ||
                          "Kunjungi etalase resmi untuk melihat katalog produk terbaru."}
                      </p>

                      <div
                        className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold"
                        style={{ color: primaryColor }}
                      >
                        <span>Kunjungi Toko</span>
                        <ExternalLink className="w-4 h-4" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-slate-200 p-10 text-center">
                <Store className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-700">
                  Belum ada toko aktif yang tampil. Jadilah merchant pertama atau jalankan seed database!
                </p>
              </div>
            )}

            {/* Trending Products */}
            {showcase.products.length > 0 && (
              <div className="mt-14">
                <h3 className="text-xl font-extrabold text-slate-900 mb-6">
                  Produk Pilihan Lintas Toko
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {showcase.products.map((product) => (
                    <Link
                      key={product.id}
                      href={`/s/${product.store.slug}`}
                      className="group bg-white rounded-2xl border border-slate-200 hover:border-red-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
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
                          <span
                            className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold text-white shadow-sm"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col">
                        <div className="text-[11px] font-semibold text-slate-400 truncate flex items-center gap-1">
                          <span>{product.store.name}</span>
                          {product.store.isVerified && (
                            <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          )}
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-slate-900 line-clamp-2 flex-1">
                          {product.name}
                        </h4>
                        <div
                          className="mt-2 text-sm sm:text-base font-extrabold"
                          style={{ color: primaryColor }}
                        >
                          {formatRupiah(product.price)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ABOUT US & HOW IT WORKS */}
        <section
          id="tentang-kami"
          className="py-16 sm:py-20"
          style={{ backgroundColor: secondaryColor }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-[2rem] bg-white p-3 shadow-xl border border-red-100">
                  {config.aboutImageUrl ? (
                    <img
                      src={config.aboutImageUrl}
                      alt={config.aboutTitle}
                      className="w-full h-72 sm:h-96 object-cover rounded-[1.5rem]"
                    />
                  ) : (
                    <div
                      className="w-full h-72 sm:h-96 rounded-[1.5rem] flex items-center justify-center text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <Building2 className="w-16 h-16" />
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <span
                  className="text-xs font-extrabold uppercase tracking-widest"
                  style={{ color: primaryColor }}
                >
                  Tentang Platform
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {config.aboutTitle}
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  {config.aboutDescription}
                </p>

                {/* 3-Step Onboarding Guide */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {config.howItWorksJson.map((step, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-5 border border-red-100 shadow-xs"
                    >
                      <span
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-xs font-extrabold text-white mb-3"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {step.step}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OFFICIAL STATEMENT & ANTI-FRAUD NOTICE */}
        <section id="kontak" className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="rounded-[2rem] border-2 p-7 sm:p-10 lg:p-12 shadow-sm"
              style={{
                borderColor: `${primaryColor}30`,
                backgroundColor: `${secondaryColor}99`,
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-xs font-extrabold border border-red-200">
                    <ShieldAlert
                      className="w-4 h-4"
                      style={{ color: primaryColor }}
                    />
                    <span style={{ color: primaryColor }}>
                      Verifikasi Resmi & Anti-Penipuan
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {config.officialStatementTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {config.officialStatementBody}
                  </p>
                </div>

                <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-red-100 shadow-xs space-y-4">
                  <div className="flex items-start gap-3">
                    <PhoneCall
                      className="w-5 h-5 mt-0.5 shrink-0"
                      style={{ color: primaryColor }}
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Hotline Resmi
                      </div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {config.hotline}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock
                      className="w-5 h-5 mt-0.5 shrink-0"
                      style={{ color: primaryColor }}
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Jam Operasional
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        {config.operationalHours}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Building2
                      className="w-5 h-5 mt-0.5 shrink-0"
                      style={{ color: primaryColor }}
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Kantor Pusat
                      </div>
                      <div className="text-sm font-medium text-slate-700 leading-relaxed">
                        {config.headOfficeAddress}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* CORPORATE-RETAIL FOOTER */}
      <footer className="bg-slate-950 text-slate-300 pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5 text-white font-extrabold text-xl">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Store className="w-4 h-4" />
                </span>
                <span>{config.platformName}</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                {config.footerDescription}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Navigasi
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#beranda" className="hover:text-white transition-colors">
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#eksplor-toko"
                    className="hover:text-white transition-colors"
                  >
                    Eksplor Toko
                  </a>
                </li>
                <li>
                  <a
                    href="#tentang-kami"
                    className="hover:text-white transition-colors"
                  >
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">
                    Masuk / Daftar Merchant
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Kontak Resmi
              </h4>
              <p className="text-sm text-slate-400">{config.hotline}</p>
              <p className="text-sm text-slate-400">{config.operationalHours}</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                {config.headOfficeAddress}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>{config.copyrightText}</p>
            <p>Powered by {config.platformName}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
