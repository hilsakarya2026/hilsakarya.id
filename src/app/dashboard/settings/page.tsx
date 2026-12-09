import { redirect } from "next/navigation";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantSettingsClient from "@/components/dashboard/MerchantSettingsClient";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  return (
    <MerchantSettingsClient
      initialStore={{
        name: ctx.store.name,
        slug: ctx.store.slug,
        bio: ctx.store.bio ?? "",
        logoUrl: ctx.store.logoUrl ?? "",
        bannerUrl: ctx.store.bannerUrl ?? "",
        themeColor: ctx.store.themeColor,
        layoutStyle: ctx.store.layoutStyle,
        whatsappNumber: ctx.store.whatsappNumber ?? "",
        workspaceMode: ctx.store.workspaceMode,
        isPublished: ctx.store.isPublished,
        isStorefrontPublic: ctx.store.isStorefrontPublic,
        plan: ctx.store.plan,
        customDomain: ctx.store.customDomain ?? "",
      }}
    />
  );
}

