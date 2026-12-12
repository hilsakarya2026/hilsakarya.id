import { redirect } from "next/navigation";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import PosShell from "@/components/pos/PosShell";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";

export const dynamic = "force-dynamic";

export default async function PosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ctx, landingConfig] = await Promise.all([
    requireMerchantOrStaffContext(),
    getLandingConfig(),
  ]);
  if (!ctx?.session) {
    redirect("/login");
  }
  if (landingConfig.maintenanceMode && ctx.session.user.role !== "ADMIN") {
    return (
      <MaintenanceScreen
        platformName={landingConfig.platformName}
        message={landingConfig.maintenanceMessage}
        hotline={landingConfig.hotline}
        whatsappUrl={landingConfig.whatsappUrl}
      />
    );
  }
  if (!ctx.store) {
    redirect(ctx.session.user.role === "ADMIN" ? "/master-admin" : "/dashboard");
  }
  if (
    ctx.session.user.role === "MERCHANT" &&
    ctx.store.workspaceMode === "STOREFRONT"
  ) {
    redirect("/dashboard/settings?hint=enable-pos");
  }

  return (
    <PosShell
      storeId={ctx.store.id}
      storeName={ctx.store.name}
      userRole={ctx.session.user.role}
    >
      {children}
    </PosShell>
  );
}

