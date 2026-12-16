import { redirect } from "next/navigation";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import { extractCouponsFromThemeConfig } from "@/lib/coupons";
import MerchantCouponsClient from "@/components/dashboard/MerchantCouponsClient";

export const dynamic = "force-dynamic";

export default async function DashboardCouponsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const coupons = extractCouponsFromThemeConfig(ctx.store.themeConfig);

  return <MerchantCouponsClient initialCoupons={coupons} />;
}

