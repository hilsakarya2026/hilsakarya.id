import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import {
  POS_DEVICE_COOKIE,
  getPairedPosStoreId,
  parseDeviceNameFromUA,
  signPosDeviceToken,
} from "@/lib/pos-device";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const pairSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(5, "Masukkan Kode Pairing Perangkat (contoh: HK-XXXXXX)")
    .max(80),
});

async function loadPosPayload(storeId: string) {
  const [store, products, cashiers, activeShift] = await Promise.all([
    prisma.store.findUnique({
      where: { id: storeId },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        whatsappNumber: true,
        devicePairingCode: true,
        qrisImageUrl: true,
        bankInfo: true,
        workspaceMode: true,
        isActive: true,
      },
    }),
    prisma.product.findMany({
      where: { storeId, isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        storeId: true,
        name: true,
        sku: true,
        barcode: true,
        rackLocation: true,
        price: true,
        costPrice: true,
        stock: true,
        category: true,
        imageUrl: true,
        isActive: true,
      },
    }),
    prisma.cashier.findMany({
      where: { storeId, isActive: true },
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
    prisma.cashShift.findFirst({
      where: { storeId, status: "OPEN" },
      orderBy: { openedAt: "desc" },
      select: {
        id: true,
        localShiftId: true,
        staffCashierId: true,
        openingCash: true,
        cashSales: true,
        nonCashSales: true,
        cashIn: true,
        cashOut: true,
        openedAt: true,
        status: true,
      },
    }),
  ]);

  if (!store || !store.isActive) return null;
  return { store, products, cashiers, activeShift };
}

export async function GET() {
  try {
    let storeId = await getPairedPosStoreId();
    if (!storeId) {
      const ctx = await requireMerchantOrStaffContext();
      storeId = ctx?.store?.id ?? null;
    }

    if (!storeId) {
      return NextResponse.json({ paired: false }, { status: 200 });
    }

    const payload = await loadPosPayload(storeId);
    if (!payload) {
      return NextResponse.json({ paired: false }, { status: 200 });
    }

    return NextResponse.json({ paired: true, ...payload });
  } catch (err) {
    console.error("POS pair GET error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data perangkat POS" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `pos-pair:${ip}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSeconds,
        "Terlalu banyak percobaan pairing perangkat. Coba lagi dalam beberapa menit."
      );
    }

    const body = await req.json();
    const parsed = pairSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const raw = parsed.data.identifier;
    const isEmail = raw.includes("@");

    let storeId: string | null = null;

    if (isEmail) {
      // SECURITY: Email-based pairing is ONLY allowed when already logged in as the store owner/staff.
      // Unauthenticated devices MUST use the secret devicePairingCode (HK-XXXXXX).
      const ctx = await requireMerchantOrStaffContext();
      if (
        !ctx?.store ||
        !ctx.store.isActive ||
        ctx.session.user.email?.toLowerCase() !== raw.toLowerCase()
      ) {
        return NextResponse.json(
          {
            error:
              "Untuk keamanan, pairing perangkat tanpa login wajib menggunakan Kode Pairing (HK-XXXXXX) dari Dashboard Pemilik Toko.",
          },
          { status: 403 }
        );
      }
      storeId = ctx.store.id;
    } else {
      const normalizedCode = raw.toUpperCase().replace(/\s+/g, "");
      const store = await prisma.store.findUnique({
        where: { devicePairingCode: normalizedCode },
        select: { id: true, isActive: true },
      });
      if (store?.isActive) {
        storeId = store.id;
      }
    }

    if (!storeId) {
      return NextResponse.json(
        {
          error:
            "Kode Pairing tidak valid atau toko nonaktif. Periksa Kode Pairing (HK-XXXXXX) di Dashboard > Pengaturan > Perangkat.",
        },
        { status: 404 }
      );
    }

    const payload = await loadPosPayload(storeId);
    if (!payload) {
      return NextResponse.json(
        { error: "Toko tidak aktif" },
        { status: 403 }
      );
    }

    const userAgent = req.headers.get("user-agent");
    const device = await prisma.posDevice.create({
      data: {
        storeId,
        deviceName: parseDeviceNameFromUA(userAgent),
        userAgent: userAgent ? userAgent.slice(0, 200) : null,
      },
      select: { id: true, deviceName: true },
    });

    const token = signPosDeviceToken(storeId, device.id);
    const res = NextResponse.json({
      paired: true,
      deviceId: device.id,
      deviceName: device.deviceName,
      ...payload,
    });
    res.cookies.set(POS_DEVICE_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 90, // 90 hari
    });
    return res;
  } catch (err) {
    console.error("POS pair POST error:", err);
    return NextResponse.json(
      { error: "Gagal menghubungkan perangkat POS" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ paired: false });
  res.cookies.delete(POS_DEVICE_COOKIE);
  return res;
}

