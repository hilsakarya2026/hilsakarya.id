import React from "react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";
import LandingPricingSection from "@/components/landing/LandingPricingSection";
import LandingFaqSection from "@/components/landing/LandingFaqSection";

export const dynamic = "force-dynamic";

export default async function HargaPage() {
  const config = await getLandingConfig();
  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      <LandingPricingSection primaryColor={primaryColor} />
      <LandingFaqSection />
    </PublicPageShell>
  );
}
