import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantCashiersClient from "@/components/dashboard/MerchantCashiersClient";

export const dynamic = "force-dynamic";

export default async function DashboardCashiersPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const cashiers = await prisma.cashier.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      username: true,
      isActive: true,
      permissions: true,
      createdAt: true,
      _count: {
        select: { attendances: true, shifts: true, orders: true },
      },
    },
  });

  return (
    <MerchantCashiersClient
      storeName={ctx.store.name}
      storeEmail={ctx.session.user.email ?? ""}
      initialPairingCode={ctx.store.devicePairingCode ?? ""}
      initialCashiers={cashiers.map((c) => ({
        id: c.id,
        name: c.name,
        username: c.username,
        isActive: c.isActive,
        permissions: (c.permissions as {
          canStockOpname?: boolean;
          canPrintBarcode?: boolean;
          canManageShifts?: boolean;
        } | null) ?? {
          canStockOpname: true,
          canPrintBarcode: true,
          canManageShifts: true,
        },
        createdAt: c.createdAt.toISOString(),
        stats: c._count,
      }))}
    />
  );
}

