import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantAttendanceClient from "@/components/dashboard/MerchantAttendanceClient";

export const dynamic = "force-dynamic";

export default async function DashboardAttendancePage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [attendances, shifts] = await Promise.all([
    prisma.attendance.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { clockInAt: "desc" },
      take: 100,
      include: {
        cashier: { select: { name: true, username: true } },
      },
    }),
    prisma.cashShift.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { openedAt: "desc" },
      take: 60,
      include: {
        cashier: { select: { name: true, email: true } },
        staffCashier: { select: { name: true, username: true } },
        _count: { select: { orders: true } },
      },
    }),
  ]);

  return (
    <MerchantAttendanceClient
      attendances={attendances.map((a) => ({
        id: a.id,
        cashierName: a.cashier.name,
        cashierUsername: a.cashier.username,
        clockInAt: a.clockInAt.toISOString(),
        clockOutAt: a.clockOutAt?.toISOString() ?? null,
        deviceInfo: a.deviceInfo ?? "-",
        syncStatus: a.syncStatus,
      }))}
      shifts={shifts.map((s) => ({
        id: s.id,
        cashierLabel:
          s.staffCashier?.name ?? s.cashier?.name ?? s.cashier?.email ?? "Kasir",
        openingCash: s.openingCash,
        cashSales: s.cashSales,
        nonCashSales: s.nonCashSales,
        expectedCash:
          s.expectedCash ?? s.openingCash + s.cashSales + s.cashIn - s.cashOut,
        closingCash: s.closingCash,
        difference:
          s.difference ??
          (s.closingCash !== null
            ? s.closingCash -
              (s.expectedCash ??
                s.openingCash + s.cashSales + s.cashIn - s.cashOut)
            : null),
        status: s.status,
        orderCount: s._count.orders,
        notes: s.notes ?? "",
        openedAt: s.openedAt.toISOString(),
        closedAt: s.closedAt?.toISOString() ?? null,
      }))}
    />
  );
}

