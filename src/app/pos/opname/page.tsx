import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import PosOpnameClient from "@/components/pos/PosOpnameClient";

export const dynamic = "force-dynamic";

export default async function PosOpnamePage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [products, opnames] = await Promise.all([
    prisma.product.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        sku: true,
        barcode: true,
        rackLocation: true,
        stock: true,
      },
    }),
    prisma.stockOpname.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { difference: true } },
      },
    }),
  ]);

  return (
    <PosOpnameClient
      products={products}
      history={opnames.map((o) => ({
        id: o.id,
        notes: o.notes,
        createdAt: o.createdAt.toISOString(),
        userName: o.user.name || o.user.email,
        itemCount: o.items.length,
        totalDiff: o.items.reduce((sum, i) => sum + i.difference, 0),
      }))}
    />
  );
}

