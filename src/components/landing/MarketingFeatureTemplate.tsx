import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

const ACCENT_ORANGE = "#F07418";
const PRIMARY_NAVY = "#102850";

export interface FeatureHighlight {
  title: string;
  description: string;
}

interface MarketingFeatureTemplateProps {
  badge: string;
  title: string;
  description: string;
  highlights: FeatureHighlight[];
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export default function MarketingFeatureTemplate({
  badge,
  title,
  description,
  highlights,
  primaryCtaLabel = "Daftar Toko Gratis",
  primaryCtaHref = "/register",
  secondaryCtaLabel = "Lihat Harga & Paket",
  secondaryCtaHref = "/harga",
}: MarketingFeatureTemplateProps) {
  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border border-slate-200 text-[#102850] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" style={{ color: ACCENT_ORANGE }} />
            <span>{badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#102850] tracking-tight leading-[1.12]">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={primaryCtaHref}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-extrabold text-white shadow-lg hover:opacity-95 transition-all"
              style={{
                backgroundColor: ACCENT_ORANGE,
                boxShadow: "0 12px 24px -8px rgba(240, 116, 24, 0.45)",
              }}
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href={secondaryCtaHref}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-extrabold bg-white border-2 text-[#102850] border-[#102850]/20 hover:bg-slate-50 transition-all"
            >
              <span>{secondaryCtaLabel}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl p-6 bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow space-y-3"
              >
                <span
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: PRIMARY_NAVY }}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

