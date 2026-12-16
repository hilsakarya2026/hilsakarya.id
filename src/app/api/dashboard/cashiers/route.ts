import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { generatePairingCode } from "@/lib/pos-device";
import { resolveStorePlanLimits } from "@/lib/plan-limits";

const createCashierSchema = z.object({
  name: z.string().trim().min(2, "Nama kasir minimal 2 karakter").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9._-]{3,30}$/,
      "Username 3–30 karakter (huruf kecil, angka, titik, garis bawah)"
    ),
  pin: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "PIN harus berupa 4 hingga 6 digit angka"),
  permissions: z
    .object({
      canStockOpname: z.boolean().default(true),
      canPrintBarcode: z.boolean().default(true),
      canManageShifts: z.boolean().default(true),
    })
    .optional(),
});

export async function GET() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
          select: {
            attendances: true,
            shifts: true,
            orders: true,
          },
        },
      },
    });

    return NextResponse.json({
      cashiers,
      devicePairingCode: ctx.store.devicePairingCode,
    });
  } catch (err) {
    console.error("GET /api/dashboard/cashiers error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar kasir" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createCashierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kasir tidak valid" },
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

    const existing = await prisma.cashier.findUnique({
      where: {
        storeId_username: {
          storeId: ctx.store.id,
          username: parsed.data.username,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Username kasir sudah digunakan di toko ini" },
        { status: 409 }
      );
    }

    const pinHash = await bcrypt.hash(parsed.data.pin, 8);
    const cashier = await prisma.cashier.create({
      data: {
        storeId: ctx.store.id,
        name: parsed.data.name,
        username: parsed.data.username,
        pinHash,
        isActive: true,
        permissions: parsed.data.permissions ?? {
          canStockOpname: true,
          canPrintBarcode: true,
          canManageShifts: true,
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        isActive: true,
        permissions: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ cashier }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard/cashiers error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan kasir" },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store || ctx.session.user.role === "STAFF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updated = await prisma.store.update({
      where: { id: ctx.store.id },
      data: { devicePairingCode: generatePairingCode() },
      select: { devicePairingCode: true },
    });

    return NextResponse.json({
      devicePairingCode: updated.devicePairingCode,
    });
  } catch (err) {
    console.error("PATCH /api/dashboard/cashiers error:", err);
    return NextResponse.json(
      { error: "Gagal membuat kode pairing baru" },
      { status: 500 }
    );
  }
}

