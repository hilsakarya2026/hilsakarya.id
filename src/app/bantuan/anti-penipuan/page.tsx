import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

export default async function AntiPenipuanPage() {
  const config = await getLandingConfig();

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-orange-50 border border-orange-200 text-[#C85605]">
            <ShieldAlert className="w-4 h-4" />
            <span>Keamanan &amp; Verifikasi Resmi</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
            {config.officialStatementTitle}
          </h1>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            <p>{config.officialStatementBody}</p>
            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-sm">
              <div>
                <span className="font-extrabold text-[#102850]">
                  Hotline Resmi:{" "}
                </span>
                {config.hotline}
              </div>
              <div>
                <span className="font-extrabold text-[#102850]">
                  Jam Operasional:{" "}
                </span>
                {config.operationalHours}
              </div>
              <div>
                <span className="font-extrabold text-[#102850]">
                  Kantor Pusat:{" "}
                </span>
                {config.headOfficeAddress}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/tentang/kontak"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-white bg-[#102850]"
            >
              <span>Hubungi Layanan Resmi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/bantuan"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-[#102850] border border-slate-300 bg-white"
            >
              <span>Kembali ke Help Center</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

