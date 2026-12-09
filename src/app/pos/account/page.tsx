import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import AccountSecurityCard from "@/components/account/AccountSecurityCard";

export const dynamic = "force-dynamic";

export default async function PosAccountPage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: ctx.session.user.id },
    select: { name: true, email: true, passwordHash: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#102850]">
          Pengaturan Akun &amp; Kata Sandi
        </h1>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          Perbarui nama, email, atau kata sandi akun Kasir / Merchant Anda.
        </p>
      </div>

      <AccountSecurityCard
        initialName={user.name ?? ""}
        initialEmail={user.email}
        hasPassword={Boolean(user.passwordHash)}
        allowEmailChange={true}
      />
    </div>
  );
}

