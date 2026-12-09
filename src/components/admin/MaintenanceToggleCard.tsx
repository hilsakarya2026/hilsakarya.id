"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Save, Wrench } from "lucide-react";

export default function MaintenanceToggleCard({
  initialEnabled,
  initialMessage,
}: {
  initialEnabled: boolean;
  initialMessage: string;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState(initialMessage);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function saveMaintenance(nextEnabled: boolean, nextMessage: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/master-admin/maintenance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maintenanceMode: nextEnabled,
          maintenanceMessage: nextMessage,
        }),
      });
      if (res.ok) {
        setEnabled(nextEnabled);
        setFeedback(
          nextEnabled
            ? "Mode Maintenance AKTIF — publik, merchant, & POS menampilkan halaman pemeliharaan."
            : "Mode Maintenance NONAKTIF — seluruh platform kembali online normal."
        );
        router.refresh();
      } else {
        setFeedback("Gagal memperbarui mode maintenance.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 shadow-xs transition-all space-y-4 ${
        enabled
          ? "bg-amber-50/90 border-amber-300"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={`p-2.5 rounded-2xl shrink-0 ${
              enabled
                ? "bg-amber-500 text-white"
                : "bg-[#102850] text-[#F07418]"
            }`}
          >
            {enabled ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <Wrench className="w-5 h-5" />
            )}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Mode Maintenance Platform
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  enabled
                    ? "bg-amber-600 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {enabled ? "MAINTENANCE AKTIF" : "SYSTEM ONLINE"}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600 mt-0.5">
              Aktifkan saat melakukan pembaruan besar. Halaman publik, storefront,
              dashboard merchant &amp; POS akan menampilkan layar pemeliharaan
              (Panel Admin tetap dapat diakses).
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => saveMaintenance(!enabled, message)}
          className={`px-5 py-2.5 rounded-full text-xs font-extrabold transition shadow-xs cursor-pointer shrink-0 disabled:opacity-50 ${
            enabled
              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
              : "bg-amber-500 hover:bg-amber-600 text-white"
          }`}
        >
          {saving
            ? "Memproses..."
            : enabled
            ? "Matikan Maintenance"
            : "Aktifkan Maintenance"}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Pesan yang ditampilkan ke pengunjung saat maintenance..."
          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-[#F07418]"
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => saveMaintenance(enabled, message)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#102850] text-white text-xs font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer shrink-0"
        >
          <Save className="w-3.5 h-3.5 text-[#F07418]" />
          <span>Simpan Pesan</span>
        </button>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
}

