import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, X } from "lucide-react";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import { SUBSCRIPTION_PLANS } from "@/lib/plans";
import PublicPageShell from "@/components/landing/PublicPageShell";
import ScrollReveal from "@/components/landing/ScrollReveal";

export const dynamic = "force-dynamic";

const ACCENT_ORANGE = "#F07418";

export default async function RegisterPlanPage() {
  const [session, config] = await Promise.all([
    getSafeSession(),
    getLandingConfig(),
  ]);

  if (session?.user) {
    if (session.user.role === "ADMIN") redirect("/master-admin");
    if (session.user.role === "STAFF") redirect("/pos");
    redirect("/dashboard");
  }

  const primaryColor = config.primaryColor || "#102850";

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <ScrollReveal playOnMount className="text-center max-w-2xl mx-auto space-y-2.5">
            <span
              className="text-xs font-extrabold uppercase tracking-widest"
              style={{ color: ACCENT_ORANGE }}
            >
              Pilih Paket Langganan
            </span>
            <h1
              className="text-3xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: primaryColor }}
            >
              Mulai Bangun Toko &amp; Kasir {config.platformName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Pilih paket yang paling sesuai dengan kebutuhan bisnis Anda, lalu
              lanjutkan ke halaman pendaftaran &amp; pembayaran.
            </p>
          </ScrollReveal>

          {/* 3-Column Pricing Selection Matching Screenshot 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan, idx) => (
              <ScrollReveal key={plan.slug} playOnMount delayMs={idx * 90}>
                <div
                  className={`h-full rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-7 transition-all duration-300 ${
                    plan.highlighted
                      ? "text-white shadow-[0_24px_54px_-16px_rgba(16,40,80,0.45)]"
                      : "bg-white border-2 text-[#102850] shadow-xs hover:shadow-lg"
                  }`}
                  style={
                    plan.highlighted
                      ? { backgroundColor: primaryColor }
                      : { borderColor: primaryColor }
                  }
                >
                  <div className="space-y-5">
                    <div
                      className={`pb-5 border-b ${
                        plan.highlighted
                          ? "border-white/25"
                          : "border-[#102850]/20"
                      }`}
                    >
                      <h2
                        className={`text-3xl font-extrabold tracking-tight ${
                          plan.highlighted ? "text-white" : "text-[#102850]"
                        }`}
                      >
                        {plan.name}
                      </h2>

                      <div className="mt-4 flex items-baseline gap-0.5">
                        <span className="text-xl font-bold">Rp</span>
                        <span className="text-4xl font-black tracking-tight">
                          {plan.monthlyDisplay}
                        </span>
                        <span className="text-lg font-bold">rb/Bulan</span>
                      </div>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-[13.5px]">
                      {plan.features.map((feat) => (
                        <li
                          key={`${feat.boldPrefix ?? ""}${feat.text}`}
                          className={`flex items-start gap-2.5 leading-snug ${
                            feat.included
                              ? plan.highlighted
                                ? "text-white/95"
                                : "text-[#102850]"
                              : plan.highlighted
                              ? "text-white/45"
                              : "text-slate-400"
                          }`}
                        >
                          {feat.included ? (
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5 stroke-[2.8]"
                              style={{
                                color: plan.highlighted
                                  ? "#FFFFFF"
                                  : primaryColor,
                              }}
                            />
                          ) : (
                            <X className="w-4 h-4 shrink-0 mt-0.5 stroke-[2.6]" />
                          )}
                          <span>
                            {feat.boldPrefix && (
                              <strong className="font-extrabold">
                                {feat.boldPrefix}
                              </strong>
                            )}
                            {feat.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/register/checkout?plan=${plan.slug}`}
                    className="w-full py-3.5 px-6 rounded-lg text-center text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-md hover:opacity-95 hover:-translate-y-0.5 transition-all"
                    style={{ backgroundColor: ACCENT_ORANGE }}
                  >
                    DAFTAR SEKARANG
                  </Link>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <p className="text-center text-xs text-slate-500">
            Sudah punya akun {config.platformName}?{" "}
            <Link
              href="/login"
              className="font-extrabold text-[#102850] hover:text-[#F07418] hover:underline"
            >
              Masuk di sini &rarr;
            </Link>
          </p>
        </div>
      </section>
    </PublicPageShell>
  );
}
