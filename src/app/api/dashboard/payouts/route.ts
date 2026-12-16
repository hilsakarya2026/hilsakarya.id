import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const payoutSchema = z.object({
  amount: z.number().int().min(10000, "Minimal pencairan Rp 10.000"),
  bankName: z.string().trim().min(2, "Nama bank wajib diisi").max(50),
  accountNumber: z.string().trim().min(5, "Nomor rekening wajib diisi").max(40),
  accountHolder: z
    .string()
    .trim()
    .min(2, "Nama pemilik rekening wajib diisi")
    .max(80),
  notes: z.string().trim().max(200).optional(),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [completedAgg, payouts] = await Promise.all([
    prisma.order.aggregate({
      where: {
        storeId: ctx.store.id,
        channel: "ONLINE",
        isRts: false,
        status: { in: ["CONFIRMED", "SHIPPED", "COMPLETED"] },
      },
      _sum: { totalAmount: true },
    }),
    prisma.payoutRequest.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const grossSettled = completedAgg._sum.totalAmount ?? 0;
  const withdrawnOrPending = payouts
    .filter((p) => p.status !== "REJECTED")
    .reduce((sum, p) => sum + p.amount, 0);

  return NextResponse.json({
    availableBalance: Math.max(0, grossSettled - withdrawnOrPending),
    grossSettled,
    payouts,
  });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = payoutSchema.safeParse({
      ...body,
      amount: Number(body.amount ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Data pencairan tidak valid",
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const [completedAgg, existingPayouts] = await Promise.all([
        tx.order.aggregate({
          where: {
            storeId: ctx.store!.id,
            channel: "ONLINE",
            isRts: false,
            status: { in: ["CONFIRMED", "SHIPPED", "COMPLETED"] },
          },
          _sum: { totalAmount: true },
        }),
        tx.payoutRequest.aggregate({
          where: {
            storeId: ctx.store!.id,
            status: { not: "REJECTED" },
          },
          _sum: { amount: true },
        }),
      ]);

      const available = Math.max(
        0,
        (completedAgg._sum.totalAmount ?? 0) -
          (existingPayouts._sum.amount ?? 0)
      );

      if (parsed.data.amount > available) {
        return { error: available } as const;
      }

      const payout = await tx.payoutRequest.create({
        data: {
          storeId: ctx.store!.id,
          amount: parsed.data.amount,
          bankName: parsed.data.bankName,
          accountNumber: parsed.data.accountNumber,
          accountHolder: parsed.data.accountHolder,
          notes: parsed.data.notes || null,
          status: "PENDING",
        },
      });

      return { payout } as const;
    });

    if ("error" in result && typeof result.error === "number") {
      return NextResponse.json(
        {
          error: `Saldo online siap cair tidak mencukupi (tersedia Rp ${result.error.toLocaleString("id-ID")})`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ payout: result.payout }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/payouts error:", err);
    return NextResponse.json(
      { error: "Gagal mengajukan pencairan dana" },
      { status: 500 }
    );
  }
}
