import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { getPairedPosStoreId } from "@/lib/pos-device";
import PosShiftsClient from "@/components/pos/PosShiftsClient";

export const dynamic = "force-dynamic";

export default async function PosShiftsPage() {
  const [pairedStoreId, ctx] = await Promise.all([
    getPairedPosStoreId(),
    requireMerchantOrStaffContext(),
  ]);
  const storeId = pairedStoreId ?? ctx?.store?.id ?? null;
  if (!storeId) {
    return <PosShiftsClient shifts={[]} />;
  }

  const shifts = await prisma.cashShift.findMany({
    where: { storeId },
    orderBy: { openedAt: "desc" },
    take: 25,
    include: {
      cashier: { select: { name: true, email: true } },
      staffCashier: { select: { name: true, username: true } },
    },
  });

  return (
    <PosShiftsClient
      shifts={shifts.map((s) => ({
        id: s.id,
        openingCash: s.openingCash,
        closingCash: s.closingCash,
        expectedCash: s.expectedCash,
        cashSales: s.cashSales,
        nonCashSales: s.nonCashSales,
        cashIn: s.cashIn,
        cashOut: s.cashOut,
        notes: s.notes,
        status: s.status,
        cashierName:
          s.staffCashier?.name || s.cashier?.name || s.cashier?.email || "Kasir",
        openedAt: s.openedAt.toISOString(),
        closedAt: s.closedAt ? s.closedAt.toISOString() : null,
      }))}
    />
  );
}

