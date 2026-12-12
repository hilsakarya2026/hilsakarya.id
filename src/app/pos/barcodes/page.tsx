import { prisma } from "@/lib/prisma";
import { resolvePosStoreContext } from "@/lib/pos-device";
import PosBarcodesClient from "@/components/pos/PosBarcodesClient";

export const dynamic = "force-dynamic";

export default async function PosBarcodesPage() {
  const ctx = await resolvePosStoreContext();
  if (!ctx?.store) {
    return <PosBarcodesClient storeName="Kasir POS" products={[]} />;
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
