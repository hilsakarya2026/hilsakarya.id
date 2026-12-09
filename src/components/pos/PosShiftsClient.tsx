"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownCircle, ArrowUpCircle, Lock, Unlock, Wallet } from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export interface ShiftItem {
  id: string;
  openingCash: number;
  closingCash: number | null;
  expectedCash: number | null;
  cashSales: number;
  nonCashSales: number;
  cashIn: number;
  cashOut: number;
  notes: string | null;
  status: "OPEN" | "CLOSED";
  cashierName: string;
  openedAt: string;
  closedAt: string | null;
}

export default function PosShiftsClient({
  shifts,
}: {
  shifts: ShiftItem[];
}) {
  const router = useRouter();
  const activeShift = shifts.find((s) => s.status === "OPEN") ?? null;

  const [openingCash, setOpeningCash] = useState("300000");
  const [shiftNotes, setShiftNotes] = useState("");
  const [cashFlowAmt, setCashFlowAmt] = useState("");
  const [closingCashInput, setClosingCashInput] = useState("");
  const [busy, setBusy] = useState(false);

  const expectedNow = activeShift
    ? activeShift.openingCash +
      activeShift.cashSales +
      activeShift.cashIn -
      activeShift.cashOut
    : 0;

  async function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/pos/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openingCash: Number(openingCash || 0),
          notes: shiftNotes,
        }),
      });
      if (res.ok) {
        setShiftNotes("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCashAction(action: "CASH_IN" | "CASH_OUT" | "CLOSE") {
    if (!activeShift) return;
    setBusy(true);
    try {
      const res = await fetch("/api/pos/shifts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shiftId: activeShift.id,
          action,
          amount: action !== "CLOSE" ? Number(cashFlowAmt || 0) : undefined,
          closingCash:
            action === "CLOSE"
              ? Number(closingCashInput || expectedNow)
              : undefined,
        }),
      });
      if (res.ok) {
        setCashFlowAmt("");
        setClosingCashInput("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#F07418]" />
          <span>Shift Kasir &amp; Arus Kas Laci</span>
        </h1>
        <p className="text-xs font-medium text-slate-500 mt-0.5">
          Catat modal awal buka kasir, kas masuk/keluar lapangan, dan rekonsiliasi tutup shift.
        </p>
      </div>

      {!activeShift ? (
        <form
          onSubmit={handleOpenShift}
          className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4 max-w-lg"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Unlock className="w-4 h-4 text-emerald-600" />
            <span>Buka Shift Kasir Baru</span>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Modal Awal Laci (IDR)
            </label>
            <input
              type="number"
              min={0}
              required
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan Shift
            </label>
            <input
              type="text"
              value={shiftNotes}
              onChange={(e) => setShiftNotes(e.target.value)}
              placeholder="Contoh: Shift Pagi"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-3 rounded-full bg-[#F07418] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            {busy ? "Membuka..." : "Buka Shift Sekarang"}
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                Shift Aktif · {activeShift.cashierName}
              </span>
              <span className="text-xs text-slate-500">
                Dibuka {formatDateTimeID(activeShift.openedAt)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Modal Awal", val: activeShift.openingCash },
                { label: "Penjualan Tunai", val: activeShift.cashSales },
                { label: "Non-Tunai (QRIS/TF)", val: activeShift.nonCashSales },
                { label: "Kas Masuk", val: activeShift.cashIn },
                { label: "Kas Keluar", val: activeShift.cashOut },
                { label: "Estimasi Kas Laci", val: expectedNow, highlight: true },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`p-3.5 rounded-2xl border ${
                    stat.highlight
                      ? "bg-[#102850] text-white border-[#102850]"
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <div
                    className={`text-[11px] font-bold ${
                      stat.highlight ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    {stat.label}
                  </div>
                  <div className="text-base font-extrabold mt-1">
                    {formatRupiah(stat.val)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0}
                value={cashFlowAmt}
                onChange={(e) => setCashFlowAmt(e.target.value)}
                placeholder="Nominal kas masuk/keluar"
                className="flex-1 min-w-44 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              />
              <button
                type="button"
                disabled={busy || !cashFlowAmt}
                onClick={() => handleCashAction("CASH_IN")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                <ArrowDownCircle className="w-3.5 h-3.5" />
                <span>Kas Masuk</span>
              </button>
              <button
                type="button"
                disabled={busy || !cashFlowAmt}
                onClick={() => handleCashAction("CASH_OUT")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                <ArrowUpCircle className="w-3.5 h-3.5" />
                <span>Kas Keluar</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Lock className="w-4 h-4 text-red-600" />
              <span>Tutup Shift (Closing)</span>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Uang Tunai Aktual di Laci (IDR)
              </label>
              <input
                type="number"
                min={0}
                value={closingCashInput}
                onChange={(e) => setClosingCashInput(e.target.value)}
                placeholder={String(expectedNow)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleCashAction("CLOSE")}
              className="w-full py-3 rounded-full bg-[#102850] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              {busy ? "Menutup Shift..." : "Tutup Shift & Simpan Laporan"}
            </button>
          </div>
        </div>
      )}

      {/* Shift History */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900">
          Riwayat Shift Kasir
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Kasir &amp; Waktu</th>
                <th className="py-2.5 px-3">Modal</th>
                <th className="py-2.5 px-3">Tunai</th>
                <th className="py-2.5 px-3">Non-Tunai</th>
                <th className="py-2.5 px-3">Aktual Tutup</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shifts.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-4">
                    <div className="font-bold text-slate-900">
                      {s.cashierName}
                    </div>
                    <div className="text-slate-500">
                      {formatDateTimeID(s.openedAt)}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold">
                    {formatRupiah(s.openingCash)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold">
                    {formatRupiah(s.cashSales)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold">
                    {formatRupiah(s.nonCashSales)}
                  </td>
                  <td className="py-2.5 px-3 font-bold">
                    {s.closingCash !== null ? formatRupiah(s.closingCash) : "-"}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === "OPEN"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

