import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import MerchantCustomersClient, {
  type CrmCustomerRow,
} from "@/components/dashboard/MerchantCustomersClient";

export const dynamic = "force-dynamic";

export default async function DashboardCustomersPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    where: {
      storeId: ctx.store.id,
      status: { not: "CANCELLED" },
      isRts: false,
      OR: [
        { customerPhone: { not: null } },
        { customerEmail: { not: null } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 2000,
    select: {
      customerName: true,
      customerPhone: true,
      customerEmail: true,
      destinationCity: true,
      totalAmount: true,
      createdAt: true,
    },
  });

  const theme =
    ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
      ? (ctx.store.themeConfig as Record<string, unknown>)
      : {};
  const savedNotes =
    theme.customerNotes && typeof theme.customerNotes === "object"
      ? (theme.customerNotes as Record<
          string,
          { note?: string; reminderDate?: string }
        >)
      : {};

  const map = new Map<string, CrmCustomerRow>();
  for (const o of orders) {
    const cleanPhone = (o.customerPhone || "").replace(/\D/g, "");
    const cleanEmail = (o.customerEmail || "").trim().toLowerCase();
    const key = cleanPhone || cleanEmail || o.customerName.trim().toLowerCase();
    if (!key) continue;

    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        key,
        name: o.customerName,
        phone: o.customerPhone || "",
        email: o.customerEmail || "",
        city: o.destinationCity || "",
        orderCount: 1,
        ltv: o.totalAmount,
        lastOrderAt: o.createdAt.toISOString(),
        note: savedNotes[key]?.note || "",
        reminderDate: savedNotes[key]?.reminderDate || "",
      });
    } else {
      existing.orderCount += 1;
      existing.ltv += o.totalAmount;
      if (!existing.email && o.customerEmail) existing.email = o.customerEmail;
      if (!existing.city && o.destinationCity) existing.city = o.destinationCity;
    }
  }

  const customers = Array.from(map.values()).sort((a, b) => b.ltv - a.ltv);
  const totalLtv = customers.reduce((sum, c) => sum + c.ltv, 0);
  const arpu = customers.length > 0 ? Math.round(totalLtv / customers.length) : 0;
  const repeatCount = customers.filter((c) => c.orderCount >= 2).length;
  const repeatRate =
    customers.length > 0 ? (repeatCount / customers.length) * 100 : 0;

  return (
    <MerchantCustomersClient
      initialCustomers={customers}
      arpu={arpu}
      repeatRate={repeatRate}
    />
  );
}

