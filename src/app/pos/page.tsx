import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import { getPairedPosStoreId } from "@/lib/pos-device";
import PosRegisterClient from "@/components/pos/PosRegisterClient";

export const dynamic = "force-dynamic";

export default async function PosRegisterPage() {
  const [pairedStoreId, ctx] = await Promise.all([
    getPairedPosStoreId(),
    requireMerchantOrStaffContext(),
  ]);

  const resolvedStoreId = pairedStoreId ?? ctx?.store?.id ?? null;

  if (!resolvedStoreId) {
    return (
      <PosRegisterClient
        store={{
          id: "",
          name: "Kasir POS",
          whatsappNumber: null,
          qrisImageUrl: null,
        }}
        initialProducts={[]}
        activeShiftId={null}
      />
    );
  }

  const [store, products, openShift] = await Promise.all([
    prisma.store.findUnique({
      where: { id: resolvedStoreId },
      select: {
        id: true,
        name: true,
        whatsappNumber: true,
        qrisImageUrl: true,
      },
    }),
    prisma.product.findMany({
      where: { storeId: resolvedStoreId, isActive: true },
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
      where: { storeId: resolvedStoreId, status: "OPEN" },
      orderBy: { openedAt: "desc" },
      select: { id: true },
    }),
  ]);

  return (
    <PosRegisterClient
      store={{
        id: store?.id ?? resolvedStoreId,
        name: store?.name ?? "Kasir POS",
        whatsappNumber: store?.whatsappNumber ?? null,
        qrisImageUrl: store?.qrisImageUrl ?? null,
      }}
      initialProducts={products}
      activeShiftId={openShift?.id ?? null}
    />
  );
}
