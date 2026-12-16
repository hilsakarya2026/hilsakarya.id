import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { resolveStorePlanLimits } from "@/lib/plan-limits";

const createCsSchema = z.object({
  name: z.string().trim().min(2, "Nama CS minimal 2 karakter").max(60),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp CS minimal 8 digit")
    .max(25),
  weight: z.number().int().min(1).max(10).default(1),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const agents = await prisma.csAgent.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
    },
  });

  return NextResponse.json({ agents });
}

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createCsSchema.safeParse({
      ...body,
      weight: Number(body.weight ?? 1),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data CS tidak valid" },
        { status: 400 }
      );
    }

    const limits = resolveStorePlanLimits({
      plan: ctx.store.plan,
      themeConfig: ctx.store.themeConfig,
    });
    const [csCount, cashierCount] = await Promise.all([
      prisma.csAgent.count({ where: { storeId: ctx.store.id } }),
      prisma.cashier.count({ where: { storeId: ctx.store.id } }),
    ]);
    if (csCount + cashierCount >= limits.maxTeamMembers) {
      return NextResponse.json(
        {
          error: `Batas maksimal ${limits.maxTeamMembers} Team Member (CS + Kasir) untuk paket ${limits.tier.toUpperCase()} telah tercapai.`,
        },
        { status: 403 }
      );
    }

    const agent = await prisma.csAgent.create({
      data: {
        storeId: ctx.store.id,
        name: parsed.data.name,
        whatsappNumber: parsed.data.whatsappNumber.replace(/[^\d+]/g, ""),
        weight: parsed.data.weight,
      },
    });

    return NextResponse.json({ agent }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/cs error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan agen CS" },
      { status: 500 }
    );
  }
}

