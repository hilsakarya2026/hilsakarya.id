import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [products, openShift] = await Promise.all([
    prisma.product.findMany({
      where: { storeId: ctx.store.id, isActive: true },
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
    prisma.cashShift.findFirst({
      where: { storeId: ctx.store.id, status: "OPEN" },
      orderBy: { openedAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    store: {
      id: ctx.store.id,
      name: ctx.store.name,
      slug: ctx.store.slug,
      whatsappNumber: ctx.store.whatsappNumber,
    },
    products,
    openShift,
  });
}

