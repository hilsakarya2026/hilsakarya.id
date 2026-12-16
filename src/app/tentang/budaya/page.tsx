import React from "react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { CultureSection } from "@/components/landing/MixueSectionsClient";

export const dynamic = "force-dynamic";

export default async function TentangBudayaPage() {
  const config = await getLandingConfig();
  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      <CultureSection
        platformName={config.platformName}
        primaryColor={primaryColor}
      />
    </PublicPageShell>
  );
}

