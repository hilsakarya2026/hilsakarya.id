"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  GraduationCap,
  Handshake,
  Heart,
  MessageSquareQuote,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const ACCENT_ORANGE = "#F07418";

interface CultureCardItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CULTURE_CARDS: CultureCardItem[] = [
  {
    id: "misi",
    title: "Misi Kami",
    description:
      "Memperkuat brand UMKM, menyukseskan mitra merchant, dan memungkinkan setiap pelaku usaha memiliki toko online sekaligus kasir digital berstandar tinggi tanpa biaya awal.",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    icon: Award,
  },
  {
    id: "visi",
    title: "Visi Kami",
    description:
      "Menjadi infrastruktur toko online dan kasir POS hybrid terdepan di Indonesia yang menghubungkan pelaku usaha lokal dengan jutaan pelanggan.",
    imageUrl:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    icon: TrendingUp,
  },
  {
    id: "core-value",
    title: "Core Value Kami",
    description:
      "Kejujuran, kecepatan eksekusi, dan keberpihakan pada pertumbuhan bisnis nyata bagi setiap merchant dari Sabang sampai Merauke.",
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80",
    icon: Heart,
  },
  {
    id: "prinsip",
    title: "Prinsip Bisnis",
    description:
      "Transparan tanpa biaya tersembunyi, mudah digunakan siapa saja dalam 30 detik, dan selalu mengutamakan keamanan transaksi.",
    imageUrl:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    icon: Briefcase,
  },
  {
    id: "filosofi",
    title: "Filosofi Mitra Kami",
    description:
      "Kesuksesan platform lahir dari kesuksesan setiap toko yang bertumbuh bersama kami, dari usaha rumahan hingga jaringan retail.",
    imageUrl:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80",
    icon: Handshake,
  },
  {
    id: "conduct",
    title: "Code of Conduct",
    description:
      "Menjaga integritas data merchant, verifikasi toko yang adil, serta perlindungan penuh dari praktik penipuan digital.",
    imageUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
    icon: ShieldCheck,
  },
  {
    id: "talenta",
    title: "Filosofi Talenta",
    description:
      "Kami percaya tim yang solid dan berintegritas adalah fondasi utama untuk menghadirkan solusi teknologi terbaik bagi UMKM Indonesia.",
    imageUrl:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    icon: GraduationCap,
  },
  {
    id: "slogan",
    title: "Slogan",
    description:
      "Karya & Solusi: menghadirkan infrastruktur toko online yang cepat, aman, dan dapat diandalkan oleh seluruh pelaku usaha lokal.",
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80",
    icon: MessageSquareQuote,
  },
];

export function MilestoneTimelineSection({
  platformName,
  primaryColor,
  defaultImageUrl,
}: {
  platformName: string;
  primaryColor: string;
  defaultImageUrl: string | null;
}) {
  const milestones = [
    {
      year: "2022",
      description: `Cikal bakal riset ${platformName} dimulai untuk membantu pelaku UMKM lokal membuat katalog online yang cepat dan ringan diakses dari media sosial.`,
      imageUrl:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
    },
    {
      year: "2023",
      description:
        "Peluncuran versi perdana sistem Link-in-Bio Storefront dengan fitur keranjang belanja instan dan integrasi WhatsApp merchant.",
      imageUrl:
        "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=80",
    },
    {
      year: "2024",
      description:
        "Ekspansi multi-tenant dengan dukungan tema retail grid, manajemen stok otomatis, dan sistem pembayaran QRIS serta COD.",
      imageUrl:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80",
    },
    {
      year: "2025",
      description:
        "Hadirnya program Verifikasi Official Merchant untuk meningkatkan kredibilitas toko UMKM di seluruh 38 provinsi Indonesia.",
      imageUrl:
        "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80",
    },
    {
      year: "2026",
      description: `Ekosistem ${platformName} generasi terbaru: Hybrid Storefront + Kasir POS Offline-First (PWA), scanner barcode, stok opname, Custom Domain PRO, dan laporan arus kas real-time.`,
      imageUrl:
        defaultImageUrl ||
        "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1000&q=80",
    },
  ];

  const [selectedIdx, setSelectedIdx] = useState(milestones.length - 1);
  const current = milestones[selectedIdx];

  return (
    <section id="sejarah" className="pt-4 pb-6 bg-white scroll-mt-20">
      {/* Top Full-Bleed Colored Banner with Blended Background Photo */}
      <div
        data-dark-surface="true"
        className="w-full relative overflow-hidden rounded-tr-[5rem] sm:rounded-tr-[8rem] text-white shadow-xl"
        style={{ backgroundColor: primaryColor }}
      >
        {/* Blended Transparent Background Image */}
        <img
          src={current.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity transition-all duration-500"
        />
        <div
          className="absolute inset-0 opacity-85"
          style={{
            background: `linear-gradient(90deg, ${primaryColor}F2 0%, ${primaryColor}CC 55%, ${primaryColor}E6 100%)`,
          }}
        />

        <div className="max-w-7xl mx-auto px-6 py-14 sm:px-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
          <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
            <span className="inline-flex items-center px-8 py-2.5 rounded-full bg-white/15 border border-white/40 text-xl font-extrabold tracking-wide shadow-sm">
              {current.year}
            </span>
            <div className="w-px h-5 bg-white/70" />
            <p className="text-sm sm:text-base text-white/95 leading-relaxed max-w-md">
              {current.description}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl p-1.5 bg-white/25 border-2 border-white/60 shadow-2xl">
              <img
                src={current.imageUrl}
                alt={`Milestone ${current.year}`}
                className="w-full h-64 sm:h-84 object-cover rounded-[1.25rem] transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Year Tracking Bar (Mixue Image 1 Style) */}
      <div className="w-full bg-[#F6F8FC] rounded-bl-[4rem] py-8 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto relative flex items-center justify-between">
          {/* Dotted Line */}
          <div className="absolute left-6 right-6 top-2.5 border-t-2 border-dotted border-slate-300" />

          {milestones.map((m, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={m.year}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="relative z-10 flex flex-col items-center gap-2 group cursor-pointer px-2"
              >
                <span className="h-5 flex items-center justify-center">
                  {active ? (
                    <img
                      src="/logo-mark.png"
                      alt=""
                      aria-hidden="true"
                      className="w-5 h-5 object-contain scale-110 transition-transform"
                    />
                  ) : (
                    <span className="w-3 h-3 rounded-full bg-[#F07418]/35 group-hover:bg-[#F07418] transition-colors" />
                  )}
                </span>
                <span
                  className={`text-xs sm:text-sm font-extrabold transition-colors ${
                    active
                      ? "text-[#102850]"
                      : "text-slate-500 group-hover:text-slate-900"
                  }`}
                >
                  {m.year}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CultureSection({
  platformName,
  primaryColor,
}: {
  platformName: string;
  primaryColor: string;
}) {
  const [activeCardId, setActiveCardId] = useState<string>("core-value");

  const rows = [
    CULTURE_CARDS.slice(0, 3),
    CULTURE_CARDS.slice(3, 6),
    CULTURE_CARDS.slice(6, 8),
  ];

  return (
    <section
      id="culture"
      className="py-14 sm:py-18 bg-white relative overflow-hidden scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <img
            src="/logo-mark.png"
            alt={platformName}
            className="w-16 h-16 object-contain mx-auto mb-2"
          />
          <div className="relative">
            <span
              aria-hidden="true"
              className="hidden sm:block text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-200/70 select-none uppercase"
            >
              {platformName} Culture
            </span>
            <h2 className="sm:-mt-10 relative text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {platformName} Culture
            </h2>
          </div>
        </div>

        {/* 8 Cards in 3-3-2 Mixue Layout with Smooth Horizontal Hover-Expand */}
        <div className="space-y-5">
          {rows.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex flex-col lg:flex-row items-stretch justify-center gap-5"
            >
              {row.map((card) => {
                const Icon = card.icon;
                const isOpen = activeCardId === card.id;

                return (
                  <div
                    key={card.id}
                    onMouseEnter={() => setActiveCardId(card.id)}
                    onClick={() => setActiveCardId(card.id)}
                    className={`group relative h-60 rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 ease-out shadow-sm ${
                      isOpen
                        ? "lg:w-[390px] shadow-xl"
                        : "lg:w-56 bg-white hover:shadow-md border border-slate-200/70"
                    }`}
                  >
                    {/* Revealed Colored Photo Backdrop */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                        isOpen ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-0 opacity-90"
                        style={{
                          background: `linear-gradient(135deg, ${primaryColor} 0%, ${ACCENT_ORANGE} 135%)`,
                        }}
                      />
                    </div>

                    {/* Content Layer */}
                    <div className="relative z-10 h-full p-7 flex flex-col justify-between">
                      <div>
                        <h3
                          className={`text-base sm:text-lg font-extrabold transition-colors duration-300 ${
                            isOpen
                              ? "text-white text-left"
                              : "text-slate-900 text-center mt-2"
                          }`}
                        >
                          {card.title}
                        </h3>

                        <div
                          className={`overflow-hidden transition-all duration-500 ease-out ${
                            isOpen
                              ? "max-h-40 opacity-100 translate-y-0 mt-3"
                              : "max-h-0 opacity-0 translate-y-3 mt-0"
                          }`}
                        >
                          <div className="w-20 h-0.5 bg-white/80 rounded-full mb-3" />
                          <p className="text-xs sm:text-[13px] text-white/95 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                      </div>

                      {/* Collapsed Bottom Icon Badge */}
                      <div
                        className={`flex justify-center transition-all duration-300 ease-out ${
                          isOpen
                            ? "opacity-0 scale-75 pointer-events-none h-0"
                            : "opacity-100 scale-100 pb-2"
                        }`}
                      >
                        <div className="relative flex flex-col items-center">
                          <img
                            src="/logo-mark.png"
                            alt=""
                            aria-hidden="true"
                            className="w-5 h-5 object-contain -mb-1.5 relative z-10"
                          />
                          <span
                            className="w-12 h-12 rounded-full flex items-center justify-center"
                            style={{
                              backgroundColor: "rgba(240, 116, 24, 0.14)",
                              color: ACCENT_ORANGE,
                            }}
                          >
                            <Icon className="w-5 h-5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const SLIDES = [
  {
    title: "Kasir Lapangan POS (Offline-First PWA)",
    subtitle: "Scan barcode kamera/USB, cetak label harga, stok opname, dan tutup shift — tetap lancar walau tanpa internet.",
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Storefront Toko Online & Custom Domain PRO",
    subtitle: "Etalase Link-in-Bio dan Retail Grid berkecepatan tinggi, siap dibagikan di Instagram, TikTok, dan domain sendiri.",
    imageUrl:
      "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Checkout WhatsApp & Rekap Laba Bersih",
    subtitle: "Invoice otomatis tanpa ribet payment gateway, langsung terhubung ke WhatsApp toko & laporan keuangan terpadu.",
    imageUrl:
      "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1200&q=80",
  },
];

export function EcosystemCarouselSection({
  platformName,
  primaryColor,
}: {
  platformName: string;
  primaryColor: string;
}) {
  const [activeIdx, setActiveIdx] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SLIDES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      id="ekosistem"
      className="py-14 sm:py-18 bg-white overflow-hidden scroll-mt-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <img
            src="/logo-mark.png"
            alt={platformName}
            className="w-16 h-16 object-contain mx-auto mb-2"
          />
          <div className="relative">
            <span
              aria-hidden="true"
              className="hidden sm:block text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 select-none"
            >
              Digital Storefront System
            </span>
            <h2 className="sm:-mt-10 relative text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Ekosistem &amp; Infrastruktur Digital
            </h2>
          </div>
        </div>

        {/* 3-Card Interactive Auto-Rotating Showcase (Large Center Slide) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {SLIDES.map((slide, idx) => {
            const isCenter = idx === activeIdx;
            return (
              <button
                key={slide.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`relative rounded-3xl overflow-hidden text-left transition-all duration-700 ease-out cursor-pointer ${
                  isCenter
                    ? "md:col-span-8 h-80 sm:h-[430px] shadow-2xl scale-100 opacity-100"
                    : "md:col-span-2 h-60 sm:h-[330px] shadow-md opacity-70 hover:opacity-95"
                }`}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,40,80,0.05) 35%, rgba(16,40,80,0.88) 100%)",
                  }}
                />
                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <div className="text-sm sm:text-base font-extrabold">
                    {slide.title}
                  </div>
                  {isCenter && (
                    <p className="text-xs text-white/85 mt-1 leading-relaxed">
                      {slide.subtitle}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Pagination Dots */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {SLIDES.map((_, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className="cursor-pointer transition-transform hover:scale-110"
              >
                {active ? (
                  <span className="flex flex-col items-center">
                    <img
                      src="/logo-mark.png"
                      alt=""
                      aria-hidden="true"
                      className="w-4 h-4 object-contain"
                    />
                  </span>
                ) : (
                  <span
                    className="block w-3 h-3 rounded-full bg-slate-200 hover:bg-slate-300"
                    style={active ? { backgroundColor: primaryColor } : undefined}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* R&D Copy Underneath */}
        <div className="mt-8 text-center max-w-2xl mx-auto">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            Inovasi Riset &amp; Pengembangan
          </h3>
          <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Tim engineering {platformName} terus mengembangkan fitur etalase
            digital, katalog instan, dan analitik merchant agar ribuan UMKM dan
            kreator Indonesia dapat berjualan dengan kecepatan dan keandalan
            setara jaringan retail nasional.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Renders a crisp, deterministic scannable-style QR SVG pattern for social links.
 * Replace href/value when user provides exact WA, IG, and TikTok URLs.
 */
export function QrCodeCard({
  label,
  href,
  accentColor,
  icon,
  qrImageSrc,
}: {
  label: string;
  href: string;
  accentColor: string;
  icon: React.ReactNode;
  qrImageSrc?: string;
}) {
  // Deterministic 15x15 QR-like matrix with standard 3 corner finder patterns (used when no custom QR image is provided)
  const seed = label.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < 15; y++) {
    for (let x = 0; x < 15; x++) {
      const inTopLeft = x < 5 && y < 5;
      const inTopRight = x >= 10 && y < 5;
      const inBotLeft = x < 5 && y >= 10;
      if (inTopLeft || inTopRight || inBotLeft) continue;
      if (((x * 7 + y * 13 + seed) % 11) < 5) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="flex flex-col items-center gap-2.5 group"
    >
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 shadow-lg border-2 border-white/60 group-hover:scale-105 transition-transform relative flex items-center justify-center overflow-hidden">
        {qrImageSrc ? (
          <img
            src={qrImageSrc}
            alt={`QR ${label}`}
            className="w-full h-full object-contain"
          />
        ) : (
          <>
            <svg viewBox="0 0 15 15" className="w-full h-full">
              {[
                [0, 0],
                [10, 0],
                [0, 10],
              ].map(([fx, fy], i) => (
                <g key={i}>
                  <rect
                    x={fx}
                    y={fy}
                    width="5"
                    height="5"
                    rx="0.8"
                    fill={accentColor}
                  />
                  <rect
                    x={fx + 0.9}
                    y={fy + 0.9}
                    width="3.2"
                    height="3.2"
                    rx="0.4"
                    fill="#FFFFFF"
                  />
                  <rect
                    x={fx + 1.6}
                    y={fy + 1.6}
                    width="1.8"
                    height="1.8"
                    rx="0.3"
                    fill={accentColor}
                  />
                </g>
              ))}
              {cells.map((c, idx) => (
                <rect
                  key={idx}
                  x={c.x}
                  y={c.y}
                  width="0.86"
                  height="0.86"
                  rx="0.15"
                  fill={accentColor}
                />
              ))}
            </svg>
            <span
              className="absolute w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center border border-slate-100"
              style={{ color: accentColor }}
            >
              {icon}
            </span>
          </>
        )}
      </div>

      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white/95 group-hover:text-[#F07418] transition-colors">
        <span className="w-5 h-5 rounded-full border border-white/50 flex items-center justify-center">
          {icon}
        </span>
        <span>{label}</span>
      </div>
    </a>
  );
}

/**
 * Bottom-right floating bird mascot with tilted speech bubble that smoothly
 * opens into a WhatsApp QR Code card on hover (Mixue reference images 1 & 2).
 */
export function FloatingMascotQr({
  platformName,
  hotline,
  primaryColor,
  whatsappUrl,
}: {
  platformName: string;
  hotline: string;
  primaryColor: string;
  whatsappUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const mascotRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const checkSurface = () => {
      if (!mascotRef.current) return;
      const rect = mascotRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const darkEls = document.querySelectorAll<HTMLElement>(
        '[data-dark-surface="true"]'
      );
      let isDark = false;
      darkEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) {
          isDark = true;
        }
      });
      setOverDark(isDark);
    };

    const scheduleCheck = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(checkSurface);
    };

    scheduleCheck();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, []);

  return (
    <div
      className="hidden sm:flex fixed bottom-5 right-5 z-40 items-end gap-2"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {/* Speech Bubble (Default) vs Expanded WhatsApp QR Card (Hover) */}
      <div className="relative">
        {/* Default Tilted Speech Bubble */}
        <div
          className={`hidden sm:block transition-all duration-300 ease-out origin-bottom-right ${
            open
              ? "opacity-0 scale-90 pointer-events-none translate-y-2"
              : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          <div className="bg-white border-2 border-slate-800 rounded-[50%] px-5 py-3.5 shadow-lg -rotate-12 text-center relative">
            <div className="text-[11px] font-bold text-slate-800 leading-tight whitespace-nowrap">
              Scan QR Code
              <span className="block">untuk bertanya</span>
            </div>
            {/* Bubble tail */}
            <span className="absolute -bottom-1.5 right-5 w-3.5 h-3.5 bg-white border-r-2 border-b-2 border-slate-800 rotate-45" />
          </div>
        </div>

        {/* Expanded WhatsApp QR Card */}
        <div
          className={`absolute bottom-0 right-0 w-64 bg-white rounded-2xl p-4 shadow-2xl border border-slate-200 text-center transition-all duration-300 ease-out origin-bottom-right ${
            open
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-90 translate-y-2 pointer-events-none"
          }`}
        >
          <a
            href={whatsappUrl || "#kontak"}
            target={whatsappUrl ? "_blank" : undefined}
            rel={whatsappUrl ? "noopener noreferrer" : undefined}
            className="block w-32 h-32 mx-auto rounded-xl bg-white p-1.5 border border-slate-100 shadow-xs hover:scale-105 transition-transform"
            title="Chat WhatsApp HilsaKarya.id"
          >
            <img
              src="/qr-whatsapp.png"
              alt={`QR WhatsApp ${platformName}`}
              className="w-full h-full object-contain"
            />
          </a>

          <div
            className="mt-2.5 text-[11px] font-extrabold"
            style={{ color: primaryColor }}
          >
            WhatsApp Layanan {platformName}
          </div>
          <div className="text-[11px] font-bold text-slate-700">{hotline}</div>
          <p className="mt-1.5 text-[10px] text-slate-500 leading-snug">
            Note: WhatsApp Layanan hanya menerima pesan (chat only), untuk
            komunikasi via call harap hubungi hotline kami.
          </p>
        </div>
      </div>

      {/* Large Transparent Bird Mascot — smoothly cross-fades to white-outlined version over dark sections */}
      <button
        ref={mascotRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle WhatsApp QR Code"
        className="relative w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 cursor-pointer transition-transform duration-300 hover:scale-105 focus:outline-none"
      >
        <img
          src="/logo-mark.png"
          alt={platformName}
          className={`absolute inset-0 w-full h-full object-contain drop-shadow-lg transition-opacity duration-300 ${
            overDark ? "opacity-0" : "opacity-100"
          }`}
        />
        <img
          src="/logo-mark-dark.png"
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-contain drop-shadow-lg transition-opacity duration-300 ${
            overDark ? "opacity-100" : "opacity-0"
          }`}
        />
      </button>
    </div>
  );
}

