import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";
import MasterPayoutsClient, {
  MasterPayoutItem,
} from "@/components/admin/MasterPayoutsClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminPayoutsPage() {
  const session = await requireMasterAdmin();
  if (!session) {
    redirect("/login");
  }

  const payouts = await prisma.payoutRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      store: {
        select: {
          name: true,
          slug: true,
          owner: { select: { email: true } },
        },
      },
    },
  });

  const formatted: MasterPayoutItem[] = payouts.map((p) => ({
    id: p.id,
    storeName: p.store.name,
    storeSlug: p.store.slug,
    ownerEmail: p.store.owner.email,
    amount: p.amount,
    bankName: p.bankName,
    accountNumber: p.accountNumber,
    accountHolder: p.accountHolder,
    status: (["PENDING", "APPROVED", "PAID", "REJECTED"].includes(p.status)
      ? p.status
      : "PENDING") as MasterPayoutItem["status"],
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
    processedAt: p.processedAt?.toISOString() ?? null,
  }));

  return <MasterPayoutsClient initialPayouts={formatted} />;
}

