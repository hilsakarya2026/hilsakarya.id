"use client";

import React, { useState } from "react";
import { Clock, Wallet } from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

interface AttendanceItem {
  id: string;
  cashierName: string;
  cashierUsername: string;
  clockInAt: string;
  clockOutAt: string | null;
  deviceInfo: string;
  syncStatus: string;
}

interface ShiftItem {
  id: string;
  cashierLabel: string;
  openingCash: number;
  cashSales: number;
  nonCashSales: number;
  expectedCash: number;
  closingCash: number | null;
  difference: number | null;
  status: string;
  orderCount: number;
  notes: string;
  openedAt: string;
  closedAt: string | null;
}

function formatDuration(startIso: string, endIso: string | null) {
  if (!endIso) return "Sedang Bertugas";
  const mins = Math.max(
    1,
    Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000)
  );
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} jam ${m} mnt` : `${m} menit`;
}

export default function MerchantAttendanceClient({
  attendances,
  shifts,
}: {
  attendances: AttendanceItem[];
  shifts: ShiftItem[];
}) {
  const [tab, setTab] = useState<"attendance" | "shifts">("attendance");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Rekap Absensi &amp; Laporan Shift Kasir
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Pantau jam masuk/pulang karyawan kasir dan audit selisih kas laci per shift secara real-time.
        </p>
      </div>

      <div className="inline-flex p-1 rounded-full bg-slate-200/70">
        <button
          type="button"
          onClick={() => setTab("attendance")}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
            tab === "attendance"
              ? "bg-white text-[#102850] shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Absensi Kasir ({attendances.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("shifts")}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
            tab === "shifts"
              ? "bg-white text-[#102850] shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Laporan Shift &amp; Kas ({shifts.length})</span>
        </button>
      </div>

      {tab === "attendance" ? (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5 font-extrabold">Karyawan</th>
                  <th className="px-5 py-3.5 font-extrabold">Jam Masuk</th>
                  <th className="px-5 py-3.5 font-extrabold">Jam Pulang</th>
                  <th className="px-5 py-3.5 font-extrabold">Durasi</th>
                  <th className="px-5 py-3.5 font-extrabold">Status Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendances.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                      Belum ada catatan absensi kasir. Absensi tercatat otomatis saat kasir login di aplikasi POS.
                    </td>
                  </tr>
                ) : (
                  attendances.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{a.cashierName}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          @{a.cashierUsername}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {formatDateTimeID(a.clockInAt)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {a.clockOutAt ? formatDateTimeID(a.clockOutAt) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            a.clockOutAt
                              ? "bg-slate-100 text-slate-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {formatDuration(a.clockInAt, a.clockOutAt)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-50 text-sky-700">
                          {a.syncStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5 font-extrabold">Kasir &amp; Waktu</th>
                  <th className="px-5 py-3.5 font-extrabold">Modal Awal</th>
                  <th className="px-5 py-3.5 font-extrabold">Tunai / Non-Tunai</th>
                  <th className="px-5 py-3.5 font-extrabold">Ekspektasi Kas</th>
                  <th className="px-5 py-3.5 font-extrabold">Uang Fisik</th>
                  <th className="px-5 py-3.5 font-extrabold">Selisih</th>
                  <th className="px-5 py-3.5 font-extrabold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shifts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                      Belum ada riwayat shift kasir.
                    </td>
                  </tr>
                ) : (
                  shifts.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{s.cashierLabel}</div>
                        <div className="text-[11px] text-slate-500">
                          {formatDateTimeID(s.openedAt)} · {s.orderCount} trx
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {formatRupiah(s.openingCash)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-800">
                          Tunai: {formatRupiah(s.cashSales)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          QRIS/Trf: {formatRupiah(s.nonCashSales)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {formatRupiah(s.expectedCash)}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {s.closingCash !== null ? formatRupiah(s.closingCash) : "—"}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold">
                        {s.difference === null ? (
                          <span className="text-slate-400">—</span>
                        ) : s.difference === 0 ? (
                          <span className="text-emerald-600">Pas (Rp 0)</span>
                        ) : s.difference > 0 ? (
                          <span className="text-emerald-600">
                            +{formatRupiah(s.difference)}
                          </span>
                        ) : (
                          <span className="text-red-600">
                            -{formatRupiah(Math.abs(s.difference))}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            s.status === "OPEN"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

