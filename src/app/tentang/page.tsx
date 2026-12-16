import React from "react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { EcosystemCarouselSection } from "@/components/landing/MixueSectionsClient";

export const dynamic = "force-dynamic";

const ACCENT_ORANGE = "#F07418";

export default async function TentangKisahPage() {
  const config = await getLandingConfig();
  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      {/* Editorial Kisah Kami & 3 Langkah */}
      <section className="py-14 sm:py-18 bg-white relative overflow-hidden">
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
            <h1 className="sm:-mt-9 relative text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {config.aboutTitle}
            </h1>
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
                <h2 className="text-base font-extrabold text-slate-900 mb-1.5">
                  {step.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ecosystem & R&D Carousel */}
      <EcosystemCarouselSection
        platformName={config.platformName}
        primaryColor={primaryColor}
      />
    </PublicPageShell>
  );
}

