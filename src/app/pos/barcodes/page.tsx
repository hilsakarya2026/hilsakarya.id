import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import PosBarcodesClient from "@/components/pos/PosBarcodesClient";

export const dynamic = "force-dynamic";

export default async function PosBarcodesPage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const products = await prisma.product.findMany({
    where: { storeId: ctx.store.id, isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      barcode: true,
      rackLocation: true,
      price: true,
    },
  });

  return <PosBarcodesClient storeName={ctx.store.name} products={products} />;
}

