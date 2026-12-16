import React from "react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { MilestoneTimelineSection } from "@/components/landing/MixueSectionsClient";

export const dynamic = "force-dynamic";

export default async function TentangSejarahVisiPage() {
  const config = await getLandingConfig();
  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      <section className="pt-10 pb-4 bg-white text-center px-5">
        <div className="max-w-3xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
            Perjalanan 2022–2026
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
            Sejarah &amp; Visi {config.platformName}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Lahir dari riset lapangan bersama pelaku UMKM lokal hingga hadir
            sebagai aplikasi terpadu Toko Online dan Kasir Digital.
          </p>
        </div>
      </section>

      <MilestoneTimelineSection
        platformName={config.platformName}
        primaryColor={primaryColor}
        defaultImageUrl={config.aboutImageUrl}
      />
    </PublicPageShell>
  );
}

