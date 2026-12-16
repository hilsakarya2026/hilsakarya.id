import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import FiturCatalogView from "@/components/landing/FiturCatalogView";

export const dynamic = "force-dynamic";

export default function FiturPage() {
  return (
    <PublicPageShell>
      <FiturCatalogView />
    </PublicPageShell>
  );
}
