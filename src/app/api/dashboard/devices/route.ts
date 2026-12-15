import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const devices = await prisma.posDevice.findMany({
    where: { storeId: ctx.store.id },
    orderBy: [{ isRevoked: "asc" }, { lastActiveAt: "desc" }],
    take: 30,
  });

  return NextResponse.json({
    devices,
    devicePairingCode: ctx.store.devicePairingCode,
  });
}

