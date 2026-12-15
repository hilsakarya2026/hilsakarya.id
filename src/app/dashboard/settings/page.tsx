import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantSettingsClient from "@/components/dashboard/MerchantSettingsClient";
import StorePaymentSettingsCard from "@/components/dashboard/StorePaymentSettingsCard";
import MerchantSettingsTabsClient from "@/components/dashboard/MerchantSettingsTabsClient";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || !ctx.session) {
    redirect("/login");
  }

  const [user, devices] = await Promise.all([
    prisma.user.findUnique({
      where: { id: ctx.session.user.id },
      select: {
        name: true,
        email: true,
        phone: true,
        language: true,
        twoFactorEnabled: true,
        passwordHash: true,
      },
    }),
    prisma.posDevice.findMany({
      where: { storeId: ctx.store.id },
      orderBy: [{ isRevoked: "asc" }, { lastActiveAt: "desc" }],
      take: 30,
    }),
  ]);

  const othersPanel = (
    <>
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
    </>
  );

  return (
    <MerchantSettingsTabsClient
      user={{
        name: user?.name ?? "",
        email: user?.email ?? ctx.session.user.email ?? "",
        phone: user?.phone ?? ctx.store.whatsappNumber ?? "",
        language: user?.language ?? "id",
        twoFactorEnabled: user?.twoFactorEnabled ?? false,
        hasPassword: Boolean(user?.passwordHash),
      }}
      store={{
        name: ctx.store.name,
        slug: ctx.store.slug,
        themeColor: ctx.store.themeColor,
        layoutStyle: ctx.store.layoutStyle,
        devicePairingCode: ctx.store.devicePairingCode ?? "",
      }}
      initialDevices={devices.map((d) => ({
        id: d.id,
        deviceName: d.deviceName,
        isRevoked: d.isRevoked,
        lastActiveAt: d.lastActiveAt.toISOString(),
        createdAt: d.createdAt.toISOString(),
      }))}
      othersPanel={othersPanel}
    />
  );
}
