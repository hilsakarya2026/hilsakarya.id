import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import { resolveStorePlanLimits } from "@/lib/plan-limits";
import MerchantShell from "@/components/dashboard/MerchantShell";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ctx, landingConfig] = await Promise.all([
    requireStoreOwnerContext(),
    getLandingConfig(),
  ]);
  if (!ctx?.session) {
    redirect("/login");
  }

  if (!ctx.store) {
    redirect(ctx.session.user.role === "ADMIN" ? "/master-admin" : "/login");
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

  const pendingOrderCount = await prisma.order.count({
    where: { storeId: ctx.store.id, status: "PENDING_PAYMENT" },
  });

  const planLimits = resolveStorePlanLimits({
    plan: ctx.store.plan,
    themeConfig: ctx.store.themeConfig,
  });

  return (
    <MerchantShell
      platformName={landingConfig.platformName}
      userEmail={ctx.session.user.email ?? ""}
      storeName={ctx.store.name}
      storeSlug={ctx.store.slug}
      themeColor={ctx.store.themeColor}
      isVerified={ctx.store.isVerified}
      workspaceMode={ctx.store.workspaceMode}
      planTier={planLimits.tier}
      pendingOrderCount={pendingOrderCount}
    >
      {children}
    </MerchantShell>
  );
}

