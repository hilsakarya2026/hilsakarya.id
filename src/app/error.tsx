"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-xl border border-slate-200 space-y-4">
        <img
          src="/logo-mark.png"
          alt="hilsakarya.id"
          className="w-16 h-16 object-contain mx-auto"
        />
        <h1 className="text-xl font-extrabold text-slate-900">
          Terjadi Gangguan Sementara
        </h1>
        <p className="text-sm text-slate-600">
          Silakan muat ulang halaman. Jika kendala berlanjut, pastikan
          konfigurasi database dan environment variable sudah terpasang.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

