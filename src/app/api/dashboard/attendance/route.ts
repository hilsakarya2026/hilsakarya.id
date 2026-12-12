import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

export async function GET() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [attendances, shifts] = await Promise.all([
      prisma.attendance.findMany({
        where: { storeId: ctx.store.id },
        orderBy: { clockInAt: "desc" },
        take: 100,
        include: {
          cashier: { select: { id: true, name: true, username: true } },
        },
      }),
      prisma.cashShift.findMany({
        where: { storeId: ctx.store.id },
        orderBy: { openedAt: "desc" },
        take: 60,
        include: {
          cashier: { select: { id: true, name: true, email: true } },
          staffCashier: { select: { id: true, name: true, username: true } },
          _count: { select: { orders: true } },
        },
      }),
    ]);

    return NextResponse.json({ attendances, shifts });
  } catch (err) {
    console.error("GET /api/dashboard/attendance error:", err);
    return NextResponse.json(
      { error: "Gagal memuat rekap absensi & shift" },
      { status: 500 }
    );
  }
}

