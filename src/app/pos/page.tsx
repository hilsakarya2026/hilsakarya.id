import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import PosRegisterClient from "@/components/pos/PosRegisterClient";

export const dynamic = "force-dynamic";

export default async function PosRegisterPage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    redirect("/login");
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
      select: { id: true },
    }),
  ]);

  return (
    <PosRegisterClient
      store={{
        id: ctx.store.id,
        name: ctx.store.name,
        whatsappNumber: ctx.store.whatsappNumber,
      }}
      initialProducts={products}
      activeShiftId={openShift?.id ?? null}
    />
  );
}

