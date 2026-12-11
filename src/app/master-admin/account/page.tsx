import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import AccountSecurityCard from "@/components/account/AccountSecurityCard";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, passwordHash: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#102850]">
          Pengaturan Akun Admin
        </h1>
        <p className="text-sm font-medium text-slate-600 mt-0.5">
          Ubah nama, alamat email login, dan kata sandi akun Administrator{" "}
          <strong>hilsakarya.id</strong>.
        </p>
      </div>

      <AccountSecurityCard
        initialName={user.name ?? "admin hilsakarya.id"}
        initialEmail={user.email}
        hasPassword={Boolean(user.passwordHash)}
        allowEmailChange={true}
        title="Profil & Keamanan Admin"
        subtitle="Pastikan kata sandi minimal 8 karakter. Setelah mengubah email atau sandi, gunakan kredensial baru untuk login berikutnya."
      />
    </div>
  );
}

