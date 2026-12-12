import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantSettingsClient from "@/components/dashboard/MerchantSettingsClient";
import StorePaymentSettingsCard from "@/components/dashboard/StorePaymentSettingsCard";
import AccountSecurityCard from "@/components/account/AccountSecurityCard";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || !ctx.session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: ctx.session.user.id },
    select: { name: true, email: true, passwordHash: true },
  });

  return (
    <div className="space-y-8">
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

      <StorePaymentSettingsCard
        store={{
          name: ctx.store.name,
          slug: ctx.store.slug,
          themeColor: ctx.store.themeColor,
          layoutStyle: ctx.store.layoutStyle,
          qrisImageUrl: ctx.store.qrisImageUrl ?? "",
          bankInfo:
            (ctx.store.bankInfo as {
              bankName?: string;
              accountNumber?: string;
              accountHolder?: string;
            } | null) ?? {},
          codConfig:
            (ctx.store.codConfig as {
              enabled?: boolean;
              maxRadiusKm?: number;
              flatFee?: number;
              notes?: string;
            } | null) ?? {},
        }}
      />

      {user && (
        <AccountSecurityCard
          initialName={user.name ?? ""}
          initialEmail={user.email}
          hasPassword={Boolean(user.passwordHash)}
          allowEmailChange={true}
          title="Pengaturan Akun & Kata Sandi"
          subtitle="Ubah nama, email login, atau atur kata sandi baru untuk akun Merchant Anda."
        />
      )}
    </div>
  );
}
