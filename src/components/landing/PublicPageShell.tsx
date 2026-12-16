import React from "react";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingFooter from "@/components/landing/LandingFooter";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";
import { FloatingMascotQr } from "@/components/landing/MixueSectionsClient";

interface PublicPageShellProps {
  children: React.ReactNode;
}

export default async function PublicPageShell({
  children,
}: PublicPageShellProps) {
  const [session, config] = await Promise.all([
    getSafeSession(),
    getLandingConfig(),
  ]);

  const userRole = session?.user?.role ?? null;

  if (config.maintenanceMode && userRole !== "ADMIN") {
    return (
      <MaintenanceScreen
        platformName={config.platformName}
        message={config.maintenanceMessage}
        hotline={config.hotline}
        whatsappUrl={config.whatsappUrl}
      />
    );
  }

  const primaryColor = config.primaryColor || "#102850";

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <LandingNavbar
        platformName={config.platformName}
        primaryColor={primaryColor}
        hotline={config.hotline}
        userRole={userRole}
      />

      <main className="flex-1">{children}</main>

      <FloatingMascotQr
        platformName={config.platformName}
        hotline={config.hotline}
        primaryColor={primaryColor}
        whatsappUrl={config.whatsappUrl}
      />

      <LandingFooter config={config} primaryColor={primaryColor} />
    </div>
  );
}

