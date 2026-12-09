import { redirect } from "next/navigation";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import MerchantShell from "@/components/dashboard/MerchantShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.session) {
    redirect("/login");
  }

  if (!ctx.store) {
    // Admin visiting /dashboard without a store gets redirected to /admin
    redirect("/admin");
  }

  const landingConfig = await getLandingConfig();

  return (
    <MerchantShell
      platformName={landingConfig.platformName}
      userEmail={ctx.session.user.email ?? ""}
      storeName={ctx.store.name}
      storeSlug={ctx.store.slug}
      themeColor={ctx.store.themeColor}
      isVerified={ctx.store.isVerified}
      workspaceMode={ctx.store.workspaceMode}
    >
      {children}
    </MerchantShell>
  );
}

