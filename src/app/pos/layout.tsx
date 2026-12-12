import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import { getPairedPosStoreId } from "@/lib/pos-device";
import PosShell from "@/components/pos/PosShell";
import PosLockGate from "@/components/pos/PosLockGate";
import MaintenanceScreen from "@/components/landing/MaintenanceScreen";

export const dynamic = "force-dynamic";

export default async function PosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [pairedStoreId, ctx, landingConfig] = await Promise.all([
    getPairedPosStoreId(),
    requireMerchantOrStaffContext(),
    getLandingConfig(),
  ]);

  if (landingConfig.maintenanceMode && ctx?.session?.user.role !== "ADMIN") {
    return (
      <MaintenanceScreen
        platformName={landingConfig.platformName}
        message={landingConfig.maintenanceMessage}
        hotline={landingConfig.hotline}
        whatsappUrl={landingConfig.whatsappUrl}
      />
    );
  }

  // If logged in as MERCHANT with STOREFRONT-only mode and no standalone paired device, redirect to settings
  if (
    !pairedStoreId &&
    ctx?.session?.user.role === "MERCHANT" &&
    ctx.store?.workspaceMode === "STOREFRONT"
  ) {
    redirect("/dashboard/settings?hint=enable-pos");
  }

  const resolvedStoreId = pairedStoreId ?? ctx?.store?.id ?? null;

  let initialStore: {
    id: string;
    name: string;
    slug: string;
    whatsappNumber: string | null;
    qrisImageUrl: string | null;
    devicePairingCode: string | null;
  } | null = null;

  let initialCashiers: {
    id: string;
    storeId: string;
    name: string;
    username: string;
    pinHash: string;
    isActive: boolean;
    permissions?: {
      canStockOpname?: boolean;
      canPrintBarcode?: boolean;
      canManageShifts?: boolean;
    } | null;
  }[] = [];

  if (resolvedStoreId) {
    const [dbStore, dbCashiers] = await Promise.all([
      prisma.store.findUnique({
        where: { id: resolvedStoreId },
        select: {
          id: true,
          name: true,
          slug: true,
          whatsappNumber: true,
          qrisImageUrl: true,
          devicePairingCode: true,
          isActive: true,
        },
      }),
      prisma.cashier.findMany({
        where: { storeId: resolvedStoreId, isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          storeId: true,
          name: true,
          username: true,
          pinHash: true,
          isActive: true,
          permissions: true,
        },
      }),
    ]);

    if (dbStore?.isActive) {
      initialStore = {
        id: dbStore.id,
        name: dbStore.name,
        slug: dbStore.slug,
        whatsappNumber: dbStore.whatsappNumber,
        qrisImageUrl: dbStore.qrisImageUrl,
        devicePairingCode: dbStore.devicePairingCode,
      };
      initialCashiers = dbCashiers.map((c) => ({
        ...c,
        permissions:
          (c.permissions as {
            canStockOpname?: boolean;
            canPrintBarcode?: boolean;
            canManageShifts?: boolean;
          } | null) ?? null,
      }));
    }
  }

  return (
    <PosShell
      storeId={initialStore?.id ?? ""}
      storeName={initialStore?.name ?? "Kasir POS hilsakarya.id"}
      userRole={ctx?.session?.user.role ?? "CASHIER"}
    >
      <PosLockGate
        initialStore={initialStore}
        initialCashiers={initialCashiers}
        ownerUser={
          ctx?.session?.user
            ? {
                name: ctx.session.user.name ?? "",
                email: ctx.session.user.email ?? "",
                role: ctx.session.user.role,
              }
            : null
        }
      >
        {children}
      </PosLockGate>
    </PosShell>
  );
}
