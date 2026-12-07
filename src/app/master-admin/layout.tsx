import { redirect } from "next/navigation";
import { requireMasterAdmin } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import MasterAdminShell from "@/components/admin/MasterAdminShell";

export const dynamic = "force-dynamic";

export default async function MasterAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireMasterAdmin();
  if (!session) {
    redirect("/login");
  }

  const config = await getLandingConfig();

  return (
    <MasterAdminShell
      platformName={config.platformName}
      adminEmail={session.user.email ?? "admin"}
    >
      {children}
    </MasterAdminShell>
  );
}

