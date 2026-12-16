import React from "react";
import Link from "next/link";
import { MessageCircle, Music2, ShieldAlert } from "lucide-react";
import type { LandingConfigData } from "@/lib/defaults";
import { QrCodeCard } from "@/components/landing/MixueSectionsClient";

interface LandingFooterProps {
  config: LandingConfigData;
  primaryColor: string;
}

export default function LandingFooter({
  config,
  primaryColor,
}: LandingFooterProps) {
  return (
    <>
      {/* Animated White-to-Navy Wave Transition (Seamless -mb-px to prevent 1px subpixel gap) */}
      <div
        className="relative w-full overflow-hidden leading-none bg-white -mb-px"
        style={{ height: "96px" }}
      >
        <div className="absolute inset-0 w-[200%] h-full animate-wave-slow">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="block w-full h-full"
          >
            <path
              d="M0,55 C150,115 450,-5 600,55 C750,115 1050,-5 1200,55 L1200,124 L0,124 Z"
              fill={primaryColor}
            />
          </svg>
        </div>
      </div>

      {/* Corporate Navy Footer */}
      <footer
        id="kontak"
        data-dark-surface="true"
        className="relative overflow-hidden text-white pt-10 pb-12 -mt-px"
        style={{ backgroundColor: primaryColor }}
      >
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

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          {/* Top Logo + Hotline */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-9">
            <Link href="/" className="inline-flex items-center gap-3.5">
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
            </Link>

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
              <div className="font-bold text-white">Jam Operasional Layanan</div>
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

          {/* 3 QR Code Cards */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            <QrCodeCard
              label="WhatsApp"
              href={config.whatsappUrl || "/tentang/kontak"}
              accentColor="#16A34A"
              qrImageSrc="/qr-whatsapp.png"
              icon={<MessageCircle className="w-3.5 h-3.5" />}
            />
            <QrCodeCard
              label="Instagram"
              href={config.instagramUrl || "/tentang/kontak"}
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
              href={config.tiktokUrl || "/tentang/kontak"}
              accentColor={primaryColor}
              icon={<Music2 className="w-3.5 h-3.5" />}
            />
          </div>
        </div>
      </footer>

      {/* Bottom White Copyright Strip */}
      <div className="bg-white py-3.5 text-center text-[11px] sm:text-xs font-medium text-slate-600 border-t border-slate-100">
        {config.copyrightText}
      </div>
    </>
  );
}

