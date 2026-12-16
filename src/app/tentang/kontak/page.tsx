import React from "react";
import { Clock, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { getLandingConfig } from "@/lib/landing";
import PublicPageShell from "@/components/landing/PublicPageShell";

export const dynamic = "force-dynamic";

export default async function TentangKontakPage() {
  const config = await getLandingConfig();

  return (
    <PublicPageShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#F6F8FC] to-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
            CSR &amp; Layanan Resmi
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight">
            Hubungi Tim {config.platformName}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Butuh bantuan pendaftaran toko, aktivasi kasir POS, atau kerja sama
            komunitas UMKM? Hubungi kami melalui kanal resmi berikut.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
            <span className="w-10 h-10 rounded-2xl bg-[#F07418] text-white flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </span>
            <h2 className="text-base font-extrabold text-[#102850]">
              Hotline Resmi
            </h2>
            <p className="text-lg font-extrabold text-slate-900">
              {config.hotline}
            </p>
            {config.whatsappUrl && (
              <a
                href={config.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A] hover:underline"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat WhatsApp Layanan</span>
              </a>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
            <span className="w-10 h-10 rounded-2xl bg-[#102850] text-white flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </span>
            <h2 className="text-base font-extrabold text-[#102850]">
              Jam Operasional
            </h2>
            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
              {config.operationalHours}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
            <span className="w-10 h-10 rounded-2xl bg-[#102850] text-white flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </span>
            <h2 className="text-base font-extrabold text-[#102850]">
              Kantor Pusat
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {config.headOfficeAddress}
            </p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-5 sm:px-8 mt-6">
          <div className="rounded-3xl border border-orange-200 bg-orange-50/70 p-6 flex flex-col sm:flex-row items-start gap-4">
            <ShieldAlert className="w-6 h-6 text-[#F07418] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-[#102850]">
                {config.officialStatementTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {config.officialStatementBody}
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

