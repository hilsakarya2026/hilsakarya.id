import { redirect } from "next/navigation";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import PosShell from "@/components/pos/PosShell";

export const dynamic = "force-dynamic";

export default async function PosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.session) {
    redirect("/login");
  }
  if (!ctx.store) {
    redirect("/admin");
  }
  if (
    ctx.session.user.role === "MERCHANT" &&
    ctx.store.workspaceMode === "STOREFRONT"
  ) {
    redirect("/dashboard/settings?hint=enable-pos");
  }

  return (
    <PosShell
      storeId={ctx.store.id}
      storeName={ctx.store.name}
      userRole={ctx.session.user.role}
    >
      {children}
    </PosShell>
  );
}

