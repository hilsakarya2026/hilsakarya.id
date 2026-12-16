import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractAbTests } from "@/lib/ab-testing";
import MerchantAbTestingClient from "@/components/dashboard/MerchantAbTestingClient";

export const dynamic = "force-dynamic";

export default async function DashboardAbTestingPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const products = await prisma.product.findMany({
    where: { storeId: ctx.store.id, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return (
    <MerchantAbTestingClient
      initialTests={extractAbTests(ctx.store.themeConfig)}
      products={products}
    />
  );
}

