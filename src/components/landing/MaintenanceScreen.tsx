import Link from "next/link";
import { MessageCircle, ShieldCheck, Wrench } from "lucide-react";

export default function MaintenanceScreen({
  platformName,
  message,
  hotline,
  whatsappUrl,
  showAdminLogin = true,
}: {
  platformName: string;
  message: string;
  hotline?: string;
  whatsappUrl?: string | null;
  showAdminLogin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#102850] via-[#0E2347] to-[#091833] text-white flex items-center justify-center p-5">
      <div className="max-w-lg w-full bg-white text-slate-900 rounded-3xl p-8 sm:p-10 shadow-2xl border border-white/10 text-center space-y-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-3xl bg-[#F6F8FC] border border-slate-200 flex items-center justify-center p-3 shadow-sm">
            <img
              src="/logo-mark.png"
              alt={platformName}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            Sedang Pemeliharaan Sistem
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102850] tracking-tight">
            {platformName} Segera Kembali
          </h1>
          <p className="text-sm font-medium text-slate-600 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F07418] hover:opacity-95 text-white text-xs font-extrabold shadow-md transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Hotline {hotline || ""}</span>
            </a>
          )}

          {showAdminLogin && (
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
            >
              <ShieldCheck className="w-4 h-4 text-[#102850]" />
              <span>Login Admin</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

