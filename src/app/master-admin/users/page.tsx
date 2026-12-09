import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";
import MasterUsersClient, {
  AdminUserItem,
} from "@/components/admin/MasterUsersClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminUsersPage() {
  const session = await requireMasterAdmin();
  if (!session) {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      accounts: { select: { provider: true } },
      store: { select: { name: true, slug: true, isActive: true } },
      staffStore: { select: { name: true, slug: true, isActive: true } },
    },
  });

  const formatted: AdminUserItem[] = users.map((u) => {
    const hasGoogle = u.accounts.some((a) => a.provider === "google");
    const activeStore = u.store ?? u.staffStore;
    return {
      id: u.id,
      name: u.name ?? "Tanpa Nama",
      email: u.email,
      image: u.image,
      role: u.role,
      authMethod: hasGoogle ? "Google OAuth" : "Email & Password",
      storeName: activeStore?.name ?? null,
      storeSlug: activeStore?.slug ?? null,
      storeActive: activeStore?.isActive ?? null,
      createdAt: u.createdAt.toISOString(),
    };
  });

  return (
    <MasterUsersClient
      initialUsers={formatted}
      currentAdminId={session.user.id}
    />
  );
}

