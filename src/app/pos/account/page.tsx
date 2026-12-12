import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
import AccountSecurityCard from "@/components/account/AccountSecurityCard";

export const dynamic = "force-dynamic";

export default async function PosAccountPage() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.session) {
    return (
      <div className="max-w-lg mx-auto p-6 mt-6 bg-white rounded-3xl border border-slate-200 text-center space-y-3">
        <h1 className="text-lg font-extrabold text-[#102850]">
          Mode Perangkat Kasir Mandiri
        </h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          Perangkat ini terhubung sebagai Kasir POS melalui Kode Pairing. Pengaturan email, kata sandi pemilik, dan reset PIN kasir dikelola oleh pemilik usaha melalui Dashboard Pemilik.
        </p>
        <Link
          href="/pos"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#102850] text-white text-xs font-extrabold"
        >
          Kembali ke Layar Kasir
        </Link>
      </div>
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: ctx.session.user.id },
    select: { name: true, email: true, passwordHash: true },
  });

  if (!user) {
    return null;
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
