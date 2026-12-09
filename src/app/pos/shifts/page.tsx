import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import PosShiftsClient from "@/components/pos/PosShiftsClient";

export const dynamic = "force-dynamic";

export default async function PosShiftsPage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const shifts = await prisma.cashShift.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { openedAt: "desc" },
    take: 25,
    include: {
      cashier: { select: { name: true, email: true } },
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
        cashierName: s.cashier.name || s.cashier.email,
        openedAt: s.openedAt.toISOString(),
        closedAt: s.closedAt ? s.closedAt.toISOString() : null,
      }))}
    />
  );
}

