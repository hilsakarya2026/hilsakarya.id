import Link from "next/link";
import {
  Cpu,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const UPGRADE_PILLARS = [
  {
    icon: Zap,
    title: "Etalase & Checkout Kilat",
    desc: "Tampilan katalog makin ringan & alur belanja makin mulus.",
  },
  {
    icon: Cpu,
    title: "Kasir POS Offline-First",
    desc: "Transaksi tetap jalan meski sinyal turun, otomatis sinkron.",
  },
  {
    icon: Layers,
    title: "Integrasi Pembayaran & Kurir",
    desc: "Arsitektur server siap hubung QRIS, VA, dan logistik nasional.",
  },
];

export default function MaintenanceScreen({
  platformName,
  message,
  hotline,
  whatsappUrl,
  showAdminLogin = true,
}: {
  platformName: string;
  message: string;
  hotline?: string;
  whatsappUrl?: string | null;
  showAdminLogin?: boolean;
}) {
  const brandTitle = (platformName || "hilsakarya.id").toUpperCase();
  const displayPhone = hotline || "0895710924080";

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#061229] text-white flex flex-col justify-between selection:bg-[#F07418]/30 selection:text-white">
      {/* Fullscreen atmospheric lighting & technical blueprint backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0">
        {/* Deep studio navy radial gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 76% 42%, rgba(28, 72, 145, 0.42) 0%, rgba(12, 31, 68, 0.82) 44%, #050E22 100%)",
          }}
        />
        {/* Warm orange rim-light halo behind the iconic engineer */}
        <div
          className="absolute -right-24 top-[14%] h-[540px] w-[540px] rounded-full blur-[125px] opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(240,116,24,0.65) 0%, rgba(240,116,24,0.14) 55%, transparent 75%)",
          }}
        />
        {/* Subtle cyan-blue accent glow on left */}
        <div
          className="absolute -left-32 bottom-[10%] h-[420px] w-[420px] rounded-full blur-[130px] opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(56,139,253,0.45) 0%, transparent 70%)",
          }}
        />
        {/* Fine architectural grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 75% at 50% 45%, #000 35%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 80% 75% at 50% 45%, #000 35%, transparent 100%)",
          }}
        />
      </div>

      {/* Top Navigation Brand Strip */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/logo-mark-dark.png"
            alt={brandTitle}
            className="w-10 h-10 sm:w-11 sm:h-11 object-contain drop-shadow-[0_4px_14px_rgba(240,116,24,0.28)]"
          />
          <div className="leading-none">
            <p className="text-base sm:text-lg font-black tracking-[0.06em] text-white">
              {brandTitle}
            </p>
            <p className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.22em] text-[#FF9A44] uppercase mt-1">
              Karya &amp; Solusi
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/12 backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF9A44] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F07418]" />
          </span>
          <span className="text-[11px] sm:text-xs font-bold tracking-wide text-slate-200">
            Pemeliharaan Terjadwal
          </span>
        </div>
      </header>

      {/* Main Fullscreen Editorial Content + Seamless Iconic Engineer */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-8 lg:pt-4 flex flex-col lg:grid lg:grid-cols-12 items-center gap-8 lg:gap-4">
        {/* Left: Bold Open Typography (No Card Box) */}
        <div className="lg:col-span-7 w-full space-y-6 sm:space-y-7 py-4 lg:py-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F07418]/15 border border-[#F07418]/35 text-[#FFB067] text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrade Arsitektur • Segera Mengudara</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl xl:text-[3.55rem] font-black tracking-tight leading-[1.08] text-white">
              Kami Sedang Meracik{" "}
              <span className="block mt-1 bg-gradient-to-r from-[#FFB366] via-[#F07418] to-[#FF8E3C] bg-clip-text text-transparent">
                Standar Baru untuk Bisnis Anda.
              </span>
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-slate-300/90 leading-relaxed font-medium">
              {message}
            </p>
          </div>

          {/* 3 Clean Open Upgrade Highlights (Borderless Left-Accent Columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-2 text-left max-w-2xl mx-auto lg:mx-0">
            {UPGRADE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-l-2 border-[#F07418]/60 pl-3.5 py-0.5 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-white">
                    <Icon className="w-3.5 h-3.5 text-[#FF9A44] shrink-0" />
                    <p className="text-xs font-extrabold tracking-tight">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#F07418] to-[#FF8A2B] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold shadow-[0_12px_32px_-8px_rgba(240,116,24,0.6)] transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi Tim Kami • {displayPhone}</span>
              </a>
            )}

            {showAdminLogin && (
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-slate-100 text-xs sm:text-sm font-bold backdrop-blur-md transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-[#FF9A44]" />
                <span>Login Admin</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right: Iconic Engineer — Seamlessly Blended at Bottom (Zero Hard Cut) */}
        <div className="lg:col-span-5 w-full self-end relative flex items-end justify-center lg:justify-end mt-2 lg:mt-0">
          {/* Concentric studio tech ring behind the engineer */}
          <div className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 lg:left-auto lg:right-8 lg:translate-x-0 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 lg:left-auto lg:right-16 lg:translate-x-0 w-[230px] h-[230px] sm:w-[320px] sm:h-[320px] rounded-full border border-[#F07418]/20" />

          {/* Floating glass diagnostic chip (top-right, desktop) */}
          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0B1E42]/80 border border-white/12 backdrop-blur-md shadow-xl absolute top-14 right-2 lg:right-0 z-20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div className="text-left leading-tight">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                Kalibrasi Sistem
              </p>
              <p className="text-[11px] font-semibold text-slate-200">
                Performa &amp; Keamanan Aktif
              </p>
            </div>
          </div>

          {/* Floating glass chip (lower-left near waist dissolve, desktop) */}
          <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0B1E42]/80 border border-[#F07418]/25 backdrop-blur-md shadow-xl absolute bottom-28 -left-4 z-20">
            <div className="w-7 h-7 rounded-xl bg-[#F07418]/20 text-[#FF9A44] flex items-center justify-center">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div className="text-left leading-tight">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFB067]">
                hilsakarya.id
              </p>
              <p className="text-[11px] font-semibold text-slate-200">
                Generasi Baru Segera Hadir
              </p>
            </div>
          </div>

          {/* Engineer Cutout with Smooth Bottom Alpha Dissolve */}
          <div className="relative w-[300px] sm:w-[390px] lg:w-[460px] xl:w-[510px] select-none pointer-events-none">
            <img
              src="/maintenance-engineer.webp"
              alt="Tim Teknis hilsakarya.id sedang menyempurnakan sistem"
              className="w-full h-auto object-contain object-bottom block drop-shadow-[0_24px_48px_rgba(0,0,0,0.55)]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, #000000 0%, #000000 68%, rgba(0,0,0,0.88) 79%, rgba(0,0,0,0.42) 91%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, #000000 0%, #000000 68%, rgba(0,0,0,0.88) 79%, rgba(0,0,0,0.42) 91%, rgba(0,0,0,0) 100%)",
              }}
            />
          </div>
        </div>
      </main>

      {/* Bottom Atmospheric Mist Layer so the engineer merges seamlessly into the viewport floor */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-36 sm:h-44 z-10"
        style={{
          background:
            "linear-gradient(to top, #050E22 0%, rgba(5,14,34,0.86) 42%, rgba(5,14,34,0.32) 74%, transparent 100%)",
        }}
      />

      {/* Minimal Seamless Footer Strip */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-400">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <span className="font-bold text-slate-200">hilsakarya.id</span> — Karya
          &amp; Solusi Digital UMKM Indonesia.
        </p>
        <p className="text-slate-400/90">
          Terima kasih telah menanti — versi terbaik kami segera meluncur.
        </p>
      </footer>
    </div>
  );
}
