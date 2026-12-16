import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Bell,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Contact,
  CreditCard,
  Filter,
  FlaskConical,
  Layers,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquare,
  PackageCheck,
  Receipt,
  Share2,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import ScrollReveal from "@/components/landing/ScrollReveal";

const ACCENT_ORANGE = "#F07418";

function ProcessStepIllustration({ stepIdx }: { stepIdx: number }) {
  if (stepIdx === 0) {
    // 01: Menampilkan Produk — Glossy Storefront Browser + Orange Bag + Gold Verified Check
    return (
      <svg
        viewBox="0 0 96 96"
        className="w-22 h-22 animate-icon-float-0 drop-shadow-[0_12px_18px_rgba(16,40,80,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="st-win" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>
          <linearGradient id="st-top" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#102850" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="st-bag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF9240" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <rect x="14" y="18" width="68" height="58" rx="14" fill="url(#st-win)" stroke="#93C5FD" strokeWidth="1.5" />
        <path d="M14 30 C14 23 20 18 28 18 H68 C76 18 82 23 82 30 V34 H14 Z" fill="url(#st-top)" />
        <circle cx="24" cy="26" r="2.5" fill="#F07418" />
        <circle cx="32" cy="26" r="2.5" fill="#FCD34D" />
        <circle cx="40" cy="26" r="2.5" fill="#34D399" />
        <rect x="46" y="42" width="26" height="6" rx="3" fill="#102850" opacity="0.22" />
        <rect x="46" y="53" width="20" height="5" rx="2.5" fill="#102850" opacity="0.16" />
        <rect x="46" y="63" width="24" height="6" rx="3" fill="#F07418" />
        {/* Floating 3D Shopping Bag */}
        <rect x="10" y="38" width="28" height="30" rx="8" fill="url(#st-bag)" />
        <path d="M18 38 C18 31 30 31 30 38" fill="none" stroke="#102850" strokeWidth="3" strokeLinecap="round" />
        <path d="M19 52 L23 56 L30 48" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* Top-Right Emerald Check Star */}
        <circle cx="77" cy="22" r="11" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M72.5 22 L75.8 25.3 L81.8 18.8" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (stepIdx === 1) {
    // 02: Menerima Pesanan — Dimensional Orange-Navy Cart + Floating Order Pill
    return (
      <svg
        viewBox="0 0 96 96"
        className="w-22 h-22 animate-icon-float-1 drop-shadow-[0_12px_18px_rgba(240,116,24,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ct-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF9A44" />
            <stop offset="100%" stopColor="#F07418" />
          </linearGradient>
          <linearGradient id="ct-box" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        {/* Soft Shadow */}
        <ellipse cx="50" cy="82" rx="24" ry="4.5" fill="#102850" opacity="0.12" />
        {/* Order Package Inside Cart */}
        <rect x="34" y="22" width="24" height="22" rx="6" fill="url(#ct-box)" />
        <path d="M41 33 L45 37 L53 29" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* Cart Body */}
        <path d="M16 28 H25 L33 62 H69 L78 36 H30" fill="url(#ct-body)" stroke="#102850" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="38" y1="44" x2="72" y2="44" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        <line x1="40" y1="53" x2="68" y2="53" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        {/* Wheels */}
        <circle cx="38" cy="72" r="6" fill="#102850" />
        <circle cx="38" cy="72" r="2.2" fill="#FCD34D" />
        <circle cx="64" cy="72" r="6" fill="#102850" />
        <circle cx="64" cy="72" r="2.2" fill="#FCD34D" />
      </svg>
    );
  }

  if (stepIdx === 2) {
    // 03: Mengelola Pesanan — Multi-Color Connected Team / CS Rotator Nodes
    return (
      <svg
        viewBox="0 0 96 96"
        className="w-22 h-22 animate-icon-float-2 drop-shadow-[0_12px_18px_rgba(37,99,235,0.2)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nd-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#102850" />
          </linearGradient>
          <linearGradient id="nd-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="nd-right" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF9240" />
            <stop offset="100%" stopColor="#F07418" />
          </linearGradient>
        </defs>
        {/* Connecting Lines */}
        <line x1="48" y1="36" x2="26" y2="64" stroke="#94A3B8" strokeWidth="3.5" strokeDasharray="4 4" strokeLinecap="round" />
        <line x1="48" y1="36" x2="70" y2="64" stroke="#94A3B8" strokeWidth="3.5" strokeDasharray="4 4" strokeLinecap="round" />
        <line x1="34" y1="68" x2="62" y2="68" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        {/* Top Leader Node */}
        <circle cx="48" cy="27" r="16" fill="url(#nd-top)" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="48" cy="23" r="4.5" fill="#FFFFFF" />
        <path d="M40 34 C41.5 29.5 54.5 29.5 56 34" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        {/* Bottom Left CS Node */}
        <circle cx="25" cy="67" r="14" fill="url(#nd-left)" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="25" cy="63.5" r="3.8" fill="#FFFFFF" />
        <path d="M18.5 73 C20 69.2 30 69.2 31.5 73" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        {/* Bottom Right POS Node */}
        <circle cx="71" cy="67" r="14" fill="url(#nd-right)" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="71" cy="63.5" r="3.8" fill="#FFFFFF" />
        <path d="M64.5 73 C66 69.2 76 69.2 77.5 73" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  // 04: Mengirim Pesanan — Colorful 3D-Style Delivery Truck Gliding Smoothly
  return (
    <svg
      viewBox="0 0 96 96"
      className="w-22 h-22 animate-truck-glide drop-shadow-[0_12px_18px_rgba(240,116,24,0.22)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tr-cargo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9240" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="tr-cab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#102850" />
        </linearGradient>
      </defs>
      {/* Speed Lines */}
      <line x1="6" y1="42" x2="14" y2="42" stroke="#F07418" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <line x1="9" y1="51" x2="15" y2="51" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" opacity="0.8" />
      {/* Cargo Box */}
      <rect x="18" y="26" width="42" height="38" rx="8" fill="url(#tr-cargo)" />
      <rect x="33" y="26" width="10" height="14" rx="2" fill="#FFE0B5" opacity="0.85" />
      {/* Cab */}
      <path d="M58 38 H74 C79 38 84 43 85 48 L87 64 H58 Z" fill="url(#tr-cab)" />
      <path d="M64 43 H74 C77 43 79 46 80 50 H64 Z" fill="#BAE6FD" />
      {/* Chassis */}
      <rect x="16" y="61" width="72" height="7" rx="3.5" fill="#102850" />
      {/* Wheels */}
      <circle cx="33" cy="69" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="33" cy="69" r="3" fill="#FCD34D" />
      <circle cx="71" cy="69" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="71" cy="69" r="3" fill="#FCD34D" />
    </svg>
  );
}

const PROCESS_STEPS = [
  {
    title: "Menampilkan Produk",
    subtitle: "Landing Page Builder & Store Builder",
    href: "/toko-online/etalase",
  },
  {
    title: "Menerima Pesanan",
    subtitle: "Checkout Form Cepat & Kasir POS Offline",
    href: "/toko-online/form-order",
  },
  {
    title: "Mengelola Pesanan",
    subtitle: "Order Management, CS Rotator & Stok",
    href: "/toko-online/manajemen-order",
  },
  {
    title: "Mengirim Pesanan",
    subtitle: "Logistik & COD Nasional Otomatis",
    href: "/toko-online/logistik",
  },
];

const CORE_SYSTEM_FEATURES = [
  {
    label: "Funnel & Store Builder",
    desc: "Etalase & landing page konversi tinggi",
    icon: Filter,
    href: "/toko-online/etalase",
    gradient: "linear-gradient(135deg, #FF9240 0%, #EA580C 100%)",
    glow: "0 10px 22px -6px rgba(240, 116, 24, 0.5)",
  },
  {
    label: "Order Form Builder",
    desc: "Checkout cepat + order bump",
    icon: ClipboardList,
    href: "/toko-online/form-order",
    gradient: "linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)",
    glow: "0 10px 22px -6px rgba(37, 99, 235, 0.45)",
  },
  {
    label: "Team & Order Management",
    desc: "CS rotator, shift kasir & status order",
    icon: Users,
    href: "/toko-online/manajemen-order",
    gradient: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
    glow: "0 10px 22px -6px rgba(5, 150, 105, 0.45)",
  },
  {
    label: "Inventory & Kasir POS",
    desc: "Stok terpadu + kasir offline-first",
    icon: Boxes,
    href: "/kasir-pos/stok",
    gradient: "linear-gradient(135deg, #1E4B8F 0%, #102850 100%)",
    glow: "0 10px 22px -6px rgba(16, 40, 80, 0.45)",
  },
  {
    label: "Expense & Operasional",
    desc: "Catat pengeluaran harian & HPP",
    icon: Receipt,
    href: "/kasir-pos/laporan",
    gradient: "linear-gradient(135deg, #FBBF24 0%, #D97706 100%)",
    glow: "0 10px 22px -6px rgba(217, 119, 6, 0.45)",
  },
  {
    label: "Smart Reporting",
    desc: "Omzet, margin & laba bersih otomatis",
    icon: BarChart3,
    href: "/kasir-pos/laporan",
    gradient: "linear-gradient(135deg, #A78BFA 0%, #6D28D9 100%)",
    glow: "0 10px 22px -6px rgba(109, 40, 217, 0.45)",
  },
];

const AUTOMATION_FEATURES = [
  {
    label: "Messages Automation",
    desc: "Notifikasi WA & SMS otomatis (Fonnte/Wablas/Zenziva)",
    icon: MessageSquare,
    href: "/toko-online/otomasi",
    gradient: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)",
    glow: "0 10px 22px -6px rgba(22, 163, 74, 0.45)",
  },
  {
    label: "Email Marketing",
    desc: "Email invoice & follow-up (Resend/Mailchimp)",
    icon: Mail,
    href: "/toko-online/otomasi",
    gradient: "linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)",
    glow: "0 10px 22px -6px rgba(2, 132, 199, 0.45)",
  },
  {
    label: "Google Contacts & CRM",
    desc: "Simpan & sinkron kontak pembeli otomatis",
    icon: Contact,
    href: "/toko-online/manajemen-order",
    gradient: "linear-gradient(135deg, #FB7185 0%, #E11D48 100%)",
    glow: "0 10px 22px -6px rgba(225, 29, 72, 0.42)",
  },
  {
    label: "Payment Processor",
    desc: "QRIS, VA, E-Wallet (Midtrans/Xendit/Tripay)",
    icon: Wallet,
    href: "/toko-online/form-order",
    gradient: "linear-gradient(135deg, #2563EB 0%, #102850 100%)",
    glow: "0 10px 22px -6px rgba(16, 40, 80, 0.45)",
  },
  {
    label: "A/B Testing & Order Bump",
    desc: "Naikkan nilai keranjang tiap checkout",
    icon: FlaskConical,
    href: "/toko-online/form-order",
    gradient: "linear-gradient(135deg, #C084FC 0%, #7C3AED 100%)",
    glow: "0 10px 22px -6px rgba(124, 58, 237, 0.45)",
  },
  {
    label: "Logistic & COD",
    desc: "Cek ongkir & COD (Biteship/RajaOngkir)",
    icon: Truck,
    href: "/toko-online/logistik",
    gradient: "linear-gradient(135deg, #FF9240 0%, #F07418 100%)",
    glow: "0 10px 22px -6px rgba(240, 116, 24, 0.5)",
  },
];

const SCALE_FEATURES = [
  {
    label: "CRM Pelanggan",
    desc: "Riwayat belanja & repeat order",
    icon: Users,
    gradient: "linear-gradient(135deg, #22D3EE 0%, #0284C7 100%)",
    glow: "0 10px 22px -6px rgba(2, 132, 199, 0.45)",
  },
  {
    label: "Funnel Effectiveness",
    desc: "Pantau rasio konversi form & toko",
    icon: Filter,
    gradient: "linear-gradient(135deg, #FF9240 0%, #EA580C 100%)",
    glow: "0 10px 22px -6px rgba(234, 88, 12, 0.48)",
  },
  {
    label: "Reseller & Tim CS",
    desc: "Distribusi order otomatis ke CS/mitra",
    icon: Share2,
    gradient: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
    glow: "0 10px 22px -6px rgba(5, 150, 105, 0.45)",
  },
  {
    label: "Custom Audience & Pixel",
    desc: "Meta Pixel, TikTok Pixel, GTM & CAPI",
    icon: Megaphone,
    gradient: "linear-gradient(135deg, #60A5FA 0%, #4F46E5 100%)",
    glow: "0 10px 22px -6px rgba(79, 70, 229, 0.45)",
  },
];

const LOGISTIC_PARTNERS = [
  { name: "JNE", tag: "EXPRESS", color: "#003B73" },
  { name: "J&T", tag: "EXPRESS", color: "#D91C24" },
  { name: "SAP", tag: "Express Courier", color: "#E66A12" },
  { name: "ninja", tag: "xpress", color: "#C8102E" },
  { name: "ID", tag: "EXPRESS", color: "#D71920" },
];

export default function LandingFeaturesShowcase() {
  return (
    <>
      {/* 1. 4-STEP CONNECTED BUSINESS FLOW (Screenshot 1 Top) */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <ScrollReveal className="text-center max-w-3xl mx-auto space-y-2.5">
            <span
              className="text-xs font-extrabold uppercase tracking-widest"
              style={{ color: ACCENT_ORANGE }}
            >
              Ekosistem Terpadu End-to-End
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight leading-tight">
              Seluruh Proses Bisnis Online &amp; Toko Dengan{" "}
              <span className="text-[#F07418]">Satu Akun hilsakarya.id</span>
            </h2>
          </ScrollReveal>

          <div className="relative">
            {/* Animated Flowing Dashed Connector Line on Desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-1/2 left-12 right-12 -translate-y-1/2 h-[2px] opacity-45 animate-dash-flow z-0"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {PROCESS_STEPS.map((step, idx) => (
                <ScrollReveal key={step.title} delayMs={idx * 90}>
                  <Link
                    href={step.href}
                    className="group h-full rounded-3xl bg-white border border-slate-200/80 p-7 text-center shadow-[0_14px_34px_-16px_rgba(16,40,80,0.12)] hover:shadow-[0_24px_50px_-16px_rgba(240,116,24,0.24)] hover:border-orange-200 hover:-translate-y-2 transition-all duration-300 flex flex-col items-center justify-between gap-4"
                  >
                    <div className="relative flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                      <ProcessStepIllustration stepIdx={idx} />
                      <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white border border-slate-200 text-[#102850] text-[11px] font-extrabold flex items-center justify-center shadow-sm">
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#102850] group-hover:text-[#F07418] transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {step.subtitle}
                      </p>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. "BISNIS ONLINE TIDAK PERNAH SEMUDAH INI!" (Screenshot 1 Bottom + 2 Top) */}
      <section className="py-16 sm:py-22 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Rich Visual Mockup Card */}
          <ScrollReveal direction="left" className="lg:col-span-5">
            <div className="relative rounded-[2rem] bg-gradient-to-br from-[#F0F5FF] via-white to-[#FFF4EC] border border-slate-200/80 p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(16,40,80,0.14)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#102850] text-white text-[11px] font-extrabold">
                  <Layers className="w-3.5 h-3.5 text-[#F07418]" />
                  <span>Workspace Bisnis Terpadu</span>
                </span>
                <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Live Sync
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Ringkasan Hari Ini</span>
                  <span className="text-[#F07418]">Online + Kasir POS</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F8FAFC] p-3">
                    <div className="text-[11px] text-slate-500 font-semibold">
                      Order Masuk
                    </div>
                    <div className="text-xl font-extrabold text-[#102850]">
                      128 Order
                    </div>
                  </div>
                  <div className="rounded-xl bg-orange-50/80 p-3">
                    <div className="text-[11px] text-slate-600 font-semibold">
                      Estimasi Laba
                    </div>
                    <div className="text-xl font-extrabold text-[#F07418]">
                      Rp 4,8 jt
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { label: "CS Rotator · Pembagian Order Otomatis", status: "Aktif" },
                  { label: "Potong Stok Online & Kasir Serempak", status: "Real-Time" },
                  { label: "Rekap Pengeluaran & Margin HPP", status: "Otomatis" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-xl bg-white/90 border border-slate-200/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-slate-700 inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#F07418] shrink-0" />
                      {row.label}
                    </span>
                    <span className="font-extrabold text-[#102850] shrink-0">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Right 6 Feature Grid */}
          <div className="lg:col-span-7 space-y-7">
            <ScrollReveal className="text-center lg:text-left space-y-2.5">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
                Bisnis online &amp; toko tidak pernah semudah ini!
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                Sistemasikan bisnis Anda sesuai kebutuhan — mulai dari etalase
                produk, pembagian kerja tim CS &amp; kasir, kontrol stok, hingga
                laporan laba bersih.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {CORE_SYSTEM_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <ScrollReveal key={feat.label} delayMs={idx * 70}>
                    <Link
                      href={feat.href}
                      className="group h-full rounded-2xl border border-slate-200/80 bg-white p-4 text-center hover:border-[#F07418]/50 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center gap-2.5"
                    >
                      <span
                        className="w-13 h-13 rounded-2xl text-white flex items-center justify-center ring-1 ring-inset ring-white/30 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300"
                        style={{
                          background: feat.gradient,
                          boxShadow: feat.glow,
                        }}
                      >
                        <Icon className="w-6 h-6" />
                      </span>
                      <div className="text-xs sm:text-sm font-extrabold text-[#102850]">
                        {feat.label}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        {feat.desc}
                      </p>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. "AUTOMATION MEMBUAT SEMUA JADI JAUH LEBIH EFISIEN" (Screenshot 2 Bottom) */}
      <section className="py-16 sm:py-22 bg-[#F8FAFC] border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 6 Automation Grid */}
          <div className="lg:col-span-7 space-y-7 order-2 lg:order-1">
            <ScrollReveal className="text-center lg:text-left space-y-2.5">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
                Automation membuat semua jadi jauh lebih efisien
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                Kirimkan notifikasi order &amp; follow-up otomatis melalui
                WhatsApp, SMS, dan Email. Konfirmasi pembayaran otomatis, ongkir
                live, hingga order bump langsung berjalan di server.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {AUTOMATION_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <ScrollReveal key={feat.label} delayMs={idx * 70}>
                    <Link
                      href={feat.href}
                      className="group h-full rounded-2xl border border-slate-200/80 bg-white p-4 text-center hover:border-[#F07418]/50 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center gap-2.5"
                    >
                      <span
                        className="w-13 h-13 rounded-2xl text-white flex items-center justify-center ring-1 ring-inset ring-white/30 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"
                        style={{
                          background: feat.gradient,
                          boxShadow: feat.glow,
                        }}
                      >
                        <Icon className="w-6 h-6" />
                      </span>
                      <div className="text-xs sm:text-sm font-extrabold text-[#102850]">
                        {feat.label}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        {feat.desc}
                      </p>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>

          {/* Right Live Automation Notification Visual */}
          <ScrollReveal direction="right" className="lg:col-span-5 order-1 lg:order-2">
            <div className="relative rounded-[2rem] bg-gradient-to-br from-[#102850] to-[#1B3B6F] text-white p-6 sm:p-7 shadow-xl space-y-4 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#F07418]/25 blur-2xl"
              />
              <div className="flex items-center justify-between relative z-10">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-11 h-11 rounded-2xl bg-[#F07418] text-white flex items-center justify-center shadow-lg animate-subtle-float">
                    <Bell className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold">
                      Server Automation Engine
                    </div>
                    <div className="text-[11px] text-white/75">
                      Trigger otomatis tiap order masuk
                    </div>
                  </div>
                </div>
                <span className="w-7 h-7 rounded-full bg-[#F07418] text-white text-xs font-extrabold flex items-center justify-center shadow-md">
                  3
                </span>
              </div>

              <div className="space-y-2.5 relative z-10 pt-1">
                {[
                  {
                    channel: "WhatsApp Automation",
                    msg: "Invoice #HK-2094 & link bayar terkirim otomatis ke pembeli",
                    color: "#22C55E",
                  },
                  {
                    channel: "Payment Webhook",
                    msg: "QRIS Rp 245.000 terverifikasi lunas · Status otomatis CONFIRMED",
                    color: "#F07418",
                  },
                  {
                    channel: "Email & CRM Sync",
                    msg: "Kontak tersimpan & event Purchase terkirim ke Meta/TikTok CAPI",
                    color: "#38BDF8",
                  },
                ].map((notif) => (
                  <div
                    key={notif.channel}
                    className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 px-4 py-3 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: notif.color }}
                      />
                      <span className="text-[#FFE0B5]">{notif.channel}</span>
                    </div>
                    <p className="text-xs text-white/90 leading-snug">
                      {notif.msg}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. "OPTIMIZE & SCALE!" + PARTNER LOGISTIK & PEMBAYARAN (Screenshot 3) */}
      <section className="py-16 sm:py-22 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Growth Visual */}
            <ScrollReveal direction="left" className="lg:col-span-5">
              <div className="rounded-[2rem] bg-gradient-to-br from-[#FFF5ED] via-white to-[#EEF4FF] border border-slate-200/80 p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(16,40,80,0.12)] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-[#C85605] text-xs font-extrabold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Scale Repeat Order</span>
                  </span>
                  <PackageCheck className="w-5 h-5 text-[#102850]" />
                </div>

                <div className="rounded-2xl bg-[#102850] text-white p-5 space-y-3">
                  <div className="text-xs text-white/75 font-semibold">
                    Konversi Funnel + Order Bump
                  </div>
                  <div className="flex items-end justify-between">
                    <div className="text-3xl font-extrabold text-[#FFB37A]">
                      +38,4%
                    </div>
                    <div className="text-xs font-bold text-emerald-300">
                      ↑ Repeat Customer
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-[#F07418]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-white border border-slate-200 p-3">
                    <div className="text-slate-500 font-semibold">
                      Tracking Iklan
                    </div>
                    <div className="font-extrabold text-[#102850] mt-0.5">
                      Meta + TikTok + GTM
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3">
                    <div className="text-slate-500 font-semibold">
                      Distribusi Tim
                    </div>
                    <div className="font-extrabold text-[#F07418] mt-0.5">
                      CS Rotator &amp; Staf
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Optimize & Scale Copy + 4 Icons */}
            <div className="lg:col-span-7 space-y-7">
              <ScrollReveal className="text-center lg:text-left space-y-2.5">
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
                  Optimize &amp; Scale!
                </h2>
                <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                  Maksimalkan sales funnel, tingkatkan engagement pelanggan
                  untuk menciptakan loyal customer, dan dorong repeat order
                  lebih tinggi setiap bulan.
                </p>
              </ScrollReveal>

              <div className="grid grid-cols-2 gap-4 sm:gap-5">
                {SCALE_FEATURES.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <ScrollReveal key={item.label} delayMs={idx * 80}>
                      <div className="group h-full rounded-2xl border border-slate-200/80 bg-white p-5 hover:border-[#F07418]/50 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center gap-2.5">
                        <span
                          className="w-13 h-13 rounded-2xl text-white flex items-center justify-center ring-1 ring-inset ring-white/30 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300"
                          style={{
                            background: item.gradient,
                            boxShadow: item.glow,
                          }}
                        >
                          <Icon className="w-6 h-6" />
                        </span>
                        <div className="text-sm font-extrabold text-[#102850]">
                          {item.label}
                        </div>
                        <p className="text-xs text-slate-500 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Partner Ekspedisi & Metode Pembayaran Instant (Clean Logo-Only Layout) */}
          <ScrollReveal className="pt-8 border-t border-slate-100 text-center space-y-12">
            {/* Pengiriman */}
            <div className="space-y-5">
              <h3 className="text-lg sm:text-2xl font-extrabold text-[#102850] tracking-tight">
                Makin mudah dengan layanan pengiriman terbaik
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-12 gap-y-4">
                {LOGISTIC_PARTNERS.map((p) => (
                  <div
                    key={p.name}
                    className="inline-flex items-baseline gap-1 hover:scale-105 transition-transform duration-300 select-none"
                  >
                    <span
                      className="text-xl sm:text-2xl font-black italic tracking-tight"
                      style={{ color: p.color }}
                    >
                      {p.name}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                      {p.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mendukung Metode Pembayaran Instant (Icon & Logo-Logo Saja) */}
            <div className="space-y-6">
              <h3 className="text-lg sm:text-2xl font-extrabold text-[#102850] tracking-tight">
                Mendukung Metode Pembayaran Instant
              </h3>

              {/* Row 1: Cards, Banks & QRIS */}
              <div className="flex flex-wrap items-center justify-center gap-x-7 sm:gap-x-10 gap-y-5 select-none">
                {/* VISA */}
                <span className="text-2xl sm:text-[26px] font-black italic tracking-tighter text-[#1A1F71] hover:scale-105 transition-transform">
                  VISA
                </span>

                {/* Mastercard */}
                <span
                  className="inline-flex flex-col items-center hover:scale-105 transition-transform"
                  aria-label="Mastercard"
                >
                  <svg viewBox="0 0 46 28" className="h-7 w-auto">
                    <circle cx="16" cy="14" r="11" fill="#EB001B" />
                    <circle cx="30" cy="14" r="11" fill="#F79E1B" opacity="0.92" />
                  </svg>
                  <span className="text-[8px] font-bold text-slate-600 -mt-0.5">
                    mastercard
                  </span>
                </span>

                {/* BCA */}
                <span className="inline-flex items-center gap-1.5 hover:scale-105 transition-transform">
                  <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
                    <circle cx="12" cy="12" r="10.5" fill="none" stroke="#0060AF" strokeWidth="2.2" />
                    <path d="M7 13c2-3.5 8-3.5 10 0M8.5 15.5c2-2 5-2 7 0" stroke="#0060AF" strokeWidth="2" strokeLinecap="round" fill="none" />
                  </svg>
                  <span className="text-xl sm:text-2xl font-black italic tracking-tight text-[#0060AF]">
                    BCA
                  </span>
                </span>

                {/* BNI */}
                <span className="inline-flex items-center gap-1 hover:scale-105 transition-transform">
                  <span className="w-5 h-5 rounded-sm bg-[#F15A22] text-white text-[10px] font-black flex items-center justify-center">
                    46
                  </span>
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-[#005E6A]">
                    BNI
                  </span>
                </span>

                {/* Mandiri */}
                <span className="inline-flex flex-col items-start leading-none hover:scale-105 transition-transform">
                  <svg viewBox="0 0 72 10" className="w-16 h-2.5 -mb-0.5" aria-hidden="true">
                    <path d="M2 7 C22 1, 46 11, 70 3" stroke="#FFB81C" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  </svg>
                  <span className="text-lg sm:text-xl font-extrabold lowercase tracking-tight text-[#003D79]">
                    mandiri
                  </span>
                </span>

                {/* PermataBank */}
                <span className="inline-flex items-center gap-1 hover:scale-105 transition-transform">
                  <span className="text-base sm:text-lg font-bold tracking-tight text-[#1E3A5F]">
                    Permata<span className="font-normal">Bank</span>
                  </span>
                  <svg viewBox="0 0 20 20" className="w-5 h-5" aria-hidden="true">
                    <path d="M10 18 L4 5 L9 8 Z" fill="#E11D48" />
                    <path d="M10 18 L16 5 L11 8 Z" fill="#16A34A" />
                  </svg>
                </span>

                {/* QRIS */}
                <span className="inline-flex items-center gap-1 hover:scale-105 transition-transform">
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-[#102850]">
                    QR<span className="text-[#F07418]">IS</span>
                  </span>
                </span>
              </div>

              {/* Row 2: E-Wallets & Retail */}
              <div className="flex flex-wrap items-center justify-center gap-x-7 sm:gap-x-10 gap-y-5 select-none">
                {/* GoPay */}
                <span className="inline-flex items-center gap-1.5 hover:scale-105 transition-transform">
                  <span className="w-6 h-6 rounded-full bg-[#00AED6] text-white flex items-center justify-center">
                    <Wallet className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                    gopay
                  </span>
                </span>

                {/* OVO */}
                <span className="text-2xl sm:text-[26px] font-black tracking-wide text-[#4C3494] hover:scale-105 transition-transform">
                  OVO
                </span>

                {/* ShopeePay */}
                <span className="inline-flex items-center gap-1.5 hover:scale-105 transition-transform">
                  <span className="w-6 h-6 rounded-md bg-[#EE4D2D] text-white text-xs font-black flex items-center justify-center">
                    S
                  </span>
                  <span className="text-left leading-none">
                    <span className="block text-[9px] font-bold text-[#EE4D2D]">
                      Shopee
                    </span>
                    <span className="block text-sm font-black text-[#EE4D2D]">
                      Pay
                    </span>
                  </span>
                </span>

                {/* DANA */}
                <span className="inline-flex items-center gap-1.5 hover:scale-105 transition-transform">
                  <span className="w-6 h-6 rounded-full bg-[#118EEA] text-white text-[11px] font-black flex items-center justify-center">
                    D
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold tracking-wider text-[#118EEA]">
                    DANA
                  </span>
                </span>

                {/* Alfamart */}
                <span className="inline-flex flex-col items-center leading-none hover:scale-105 transition-transform">
                  <span className="text-lg sm:text-xl font-black italic tracking-tight">
                    <span className="text-[#004A99]">Alfa</span>
                    <span className="text-[#E31E24]">mart</span>
                  </span>
                  <span className="w-full h-1 rounded-full bg-gradient-to-r from-[#004A99] via-[#FFCC00] to-[#E31E24] mt-0.5" />
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. "TERINTEGRASI DENGAN BANYAK TOOLS LAINNYA" (Animated 3D Puzzle & Orbiting Hub — Signature hilsakarya.id) */}
      <section className="py-16 sm:py-22 bg-white border-t border-slate-100 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <ScrollReveal direction="left" className="lg:col-span-5 space-y-4 text-center lg:text-left">
            <span
              className="text-xs font-extrabold uppercase tracking-widest"
              style={{ color: ACCENT_ORANGE }}
            >
              Ekosistem Terhubung
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#102850] tracking-tight leading-[1.12]">
              Terintegrasi Dengan Banyak Tools Lainnya
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              hilsakarya.id dapat diintegrasikan secara mudah dengan tools
              favorit Anda — seperti WhatsApp Gateway (Fonnte, Wablas, Zenziva),
              Meta &amp; TikTok Pixel/CAPI, Google, Resend/Mailchimp,
              Midtrans/Xendit, hingga Biteship &amp; RajaOngkir untuk
              meningkatkan omzet secara aman melalui koneksi server-side.
            </p>
          </ScrollReveal>

          {/* Right Animated Interlocking 3D Puzzle + Floating Orbiting Badges */}
          <ScrollReveal direction="scale" className="lg:col-span-7 flex justify-center">
            <div className="relative w-full max-w-[460px] h-[340px] sm:h-[380px] flex items-center justify-center select-none">
              {/* Soft Ambient Brand Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-20"
                style={{
                  background:
                    "radial-gradient(circle, #F07418 0%, #102850 70%, transparent 100%)",
                }}
              />

              {/* 4 Interlocking Sculpted 3D Puzzle Pieces */}
              <div className="relative w-[290px] h-[290px] sm:w-[320px] sm:h-[320px]">
                {/* Piece 1: Top-Left (Orange — WhatsApp / Zenziva) */}
                <div className="animate-puzzle-a absolute top-1 left-1 w-[144px] h-[144px] sm:w-[158px] sm:h-[158px] drop-shadow-[0_18px_28px_rgba(240,116,24,0.32)] hover:scale-105 transition-transform duration-300">
                  <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pz-orange" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FF9240" />
                        <stop offset="100%" stopColor="#F07418" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M22,12 H118 A12,12 0 0,1 130,24 V52 C148,52 148,88 130,88 V118 A12,12 0 0,1 118,130 H88 C88,112 52,112 52,130 H22 A12,12 0 0,1 10,118 V24 A12,12 0 0,1 22,12 Z"
                      fill="url(#pz-orange)"
                    />
                  </svg>
                  <div className="absolute inset-0 pr-4 pb-4 flex flex-col items-center justify-center text-white">
                    <span className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mb-1">
                      <MessageCircle className="w-5 h-5" />
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold tracking-tight">
                      WA · Zenziva
                    </span>
                  </div>
                </div>

                {/* Piece 2: Top-Right (Navy — Meta / Facebook) */}
                <div className="animate-puzzle-b absolute top-1 right-0 w-[144px] h-[144px] sm:w-[158px] sm:h-[158px] drop-shadow-[0_18px_28px_rgba(16,40,80,0.34)] hover:scale-105 transition-transform duration-300">
                  <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pz-navy" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#1E4682" />
                        <stop offset="100%" stopColor="#102850" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M36,12 H136 A12,12 0 0,1 148,24 V118 A12,12 0 0,1 136,130 H104 C104,148 68,148 68,130 H36 A12,12 0 0,1 24,118 V88 C42,88 42,52 24,52 V24 A12,12 0 0,1 36,12 Z"
                      fill="url(#pz-navy)"
                    />
                  </svg>
                  <div className="absolute inset-0 pl-5 pb-3 flex flex-col items-center justify-center text-white">
                    <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-2xl font-black mb-0.5">
                      f
                    </span>
                    <span className="text-xs font-extrabold tracking-tight">
                      Meta CAPI
                    </span>
                  </div>
                </div>

                {/* Piece 3: Bottom-Left (Warm Gold — Google & GTM) */}
                <div className="animate-puzzle-b absolute bottom-0 left-1 w-[144px] h-[144px] sm:w-[158px] sm:h-[158px] drop-shadow-[0_18px_28px_rgba(245,158,11,0.28)] hover:scale-105 transition-transform duration-300">
                  <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pz-gold" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FCD34D" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M22,30 H52 C52,12 88,12 88,30 H118 A12,12 0 0,1 130,42 V72 C112,72 112,108 130,108 V136 A12,12 0 0,1 118,148 H22 A12,12 0 0,1 10,136 V42 A12,12 0 0,1 22,30 Z"
                      fill="url(#pz-gold)"
                    />
                  </svg>
                  <div className="absolute inset-0 pr-5 pt-4 flex flex-col items-center justify-center">
                    <span className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-xl font-black text-[#EA4335] mb-1">
                      G
                    </span>
                    <span className="text-xs font-extrabold text-[#102850]">
                      Google · GTM
                    </span>
                  </div>
                </div>

                {/* Piece 4: Bottom-Right (Sky Blue — Email / Resend / Mailchimp) */}
                <div className="animate-puzzle-a absolute bottom-0 right-0 w-[144px] h-[144px] sm:w-[158px] sm:h-[158px] drop-shadow-[0_18px_28px_rgba(14,165,233,0.28)] hover:scale-105 transition-transform duration-300">
                  <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pz-sky" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#0284C7" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M36,30 H68 C68,48 104,48 104,30 H136 A12,12 0 0,1 148,42 V136 A12,12 0 0,1 136,148 H36 A12,12 0 0,1 24,136 V108 C6,108 6,72 24,72 V42 A12,12 0 0,1 36,30 Z"
                      fill="url(#pz-sky)"
                    />
                  </svg>
                  <div className="absolute inset-0 pl-4 pt-5 flex flex-col items-center justify-center text-white">
                    <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-1">
                      <Mail className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-extrabold tracking-tight">
                      Email · Resend
                    </span>
                  </div>
                </div>

                {/* Center Connecting hilsakarya.id Bird Emblem */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-white shadow-[0_12px_30px_rgba(16,40,80,0.28)] border-4 border-white flex items-center justify-center">
                  <img
                    src="/logo-mark.png"
                    alt="hilsakarya.id"
                    className="w-11 h-11 object-contain"
                  />
                </div>
              </div>

              {/* 4 Floating Orbiting 3D-Style Tool Bubbles */}
              <div className="animate-orbit-1 absolute top-2 left-[46%] z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white shadow-lg border-2 border-white flex items-center justify-center text-[11px] font-black">
                WA
              </div>

              <div className="animate-orbit-2 absolute top-[44%] left-1 sm:left-4 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#102850] to-[#2563EB] text-white shadow-lg border-2 border-white flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>

              <div className="animate-orbit-3 absolute top-[42%] right-1 sm:right-4 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#F07418] to-[#EA580C] text-white shadow-lg border-2 border-white flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>

              <div className="animate-orbit-4 absolute bottom-1 left-[44%] z-30 px-3 py-1.5 rounded-full bg-[#102850] text-white shadow-lg border-2 border-white text-[10px] font-extrabold tracking-wide">
                Server API
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}

