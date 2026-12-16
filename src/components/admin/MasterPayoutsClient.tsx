"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  Wallet,
  XCircle,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export interface MasterPayoutItem {
  id: string;
  storeName: string;
  storeSlug: string;
  ownerEmail: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: "PENDING" | "APPROVED" | "PAID" | "REJECTED";
  notes: string | null;
  createdAt: string;
  processedAt: string | null;
}

const STATUS_STYLE: Record<MasterPayoutItem["status"], { label: string; cls: string }> = {
  PENDING: {
    label: "Menunggu Review",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  APPROVED: {
    label: "Disetujui (Siap Transfer)",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  PAID: {
    label: "Sudah Ditransfer",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  REJECTED: {
    label: "Ditolak (Saldo Dikembalikan)",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
};

export default function MasterPayoutsClient({
  initialPayouts,
}: {
  initialPayouts: MasterPayoutItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  function handleManualRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  }

  async function updateStatus(
    payout: MasterPayoutItem,
    nextStatus: MasterPayoutItem["status"]
  ) {
    let notes: string | undefined;
    if (nextStatus === "REJECTED") {
      const reason = window.prompt(
        `Alasan penolakan pencairan ${formatRupiah(payout.amount)} untuk ${payout.storeName}:`
      );
      if (reason === null) return;
      notes = reason.trim() || "Ditolak oleh Admin Platform";
    } else if (nextStatus === "PAID") {
      const ok = window.confirm(
        `Konfirmasi bahwa dana ${formatRupiah(payout.amount)} sudah ditransfer ke ${payout.bankName} ${payout.accountNumber} a.n. ${payout.accountHolder}?`
      );
      if (!ok) return;
    }

    setBusyId(payout.id);
    try {
      const res = await fetch(`/api/master-admin/payouts/${payout.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, notes }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Gagal memperbarui status pencairan");
      }
    } finally {
      setBusyId(null);
    }
  }

  const pendingTotal = initialPayouts
    .filter((p) => p.status === "PENDING" || p.status === "APPROVED")
    .reduce((sum, p) => sum + p.amount, 0);
  const paidTotal = initialPayouts
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  const filtered = initialPayouts.filter((p) => {
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.storeName.toLowerCase().includes(q) ||
      p.accountHolder.toLowerCase().includes(q) ||
      p.accountNumber.toLowerCase().includes(q) ||
      p.bankName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102850] tracking-tight">
            Manajemen Pencairan Dana Merchant
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tinjau, setujui, atau tolak pengajuan withdraw saldo online merchant secara real-time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Sinkronkan</span>
          </button>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari toko, bank, rekening..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-bold text-slate-500">Perlu Diproses (Pending/Approved)</div>
          <div className="text-2xl font-extrabold text-[#F07418] mt-1">
            {formatRupiah(pendingTotal)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {initialPayouts.filter((p) => p.status === "PENDING").length} menunggu review
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-bold text-slate-500">Total Sudah Ditransfer (PAID)</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatRupiah(paidTotal)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {initialPayouts.filter((p) => p.status === "PAID").length} transaksi selesai
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-bold text-slate-500">Total Pengajuan</div>
          <div className="text-2xl font-extrabold text-[#102850] mt-1">
            {initialPayouts.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Tersinkron otomatis dengan saldo merchant
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "ALL", label: `Semua (${initialPayouts.length})` },
          {
            id: "PENDING",
            label: `Pending (${initialPayouts.filter((p) => p.status === "PENDING").length})`,
          },
          {
            id: "APPROVED",
            label: `Disetujui (${initialPayouts.filter((p) => p.status === "APPROVED").length})`,
          },
          {
            id: "PAID",
            label: `Lunas (${initialPayouts.filter((p) => p.status === "PAID").length})`,
          },
          {
            id: "REJECTED",
            label: `Ditolak (${initialPayouts.filter((p) => p.status === "REJECTED").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              statusFilter === tab.id
                ? "bg-[#102850] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Toko &amp; Pengaju</th>
                <th className="py-3.5 px-4">Rekening Tujuan</th>
                <th className="py-3.5 px-4">Nominal</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-slate-400">
                    <Wallet className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Belum ada pengajuan pencairan dana pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const meta = STATUS_STYLE[p.status];
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5">
                        <Link
                          href={`/s/${p.storeSlug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 font-bold text-[#102850] hover:text-[#F07418]"
                        >
                          <span>{p.storeName}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                        <div className="text-xs text-slate-400">{p.ownerEmail}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Diajukan: {formatDateTimeID(p.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{p.bankName}</div>
                        <div className="font-mono text-xs font-semibold text-[#102850]">
                          {p.accountNumber}
                        </div>
                        <div className="text-xs text-slate-500">a.n. {p.accountHolder}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900">
                          {formatRupiah(p.amount)}
                        </div>
                        {p.notes && (
                          <div className="text-[11px] text-slate-500 mt-0.5 max-w-[200px] truncate">
                            Catatan: {p.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${meta.cls}`}
                        >
                          {meta.label}
                        </span>
                        {p.processedAt && (
                          <div className="text-[10px] text-slate-400 mt-1">
                            Diproses: {formatDateTimeID(p.processedAt)}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {p.status === "PENDING" && (
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => void updateStatus(p, "APPROVED")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Setujui</span>
                            </button>
                          )}
                          {(p.status === "PENDING" || p.status === "APPROVED") && (
                            <>
                              <button
                                type="button"
                                disabled={busyId === p.id}
                                onClick={() => void updateStatus(p, "PAID")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Tandai Lunas</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === p.id}
                                onClick={() => void updateStatus(p, "REJECTED")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </button>
                            </>
                          )}
                          {(p.status === "PAID" || p.status === "REJECTED") && (
                            <span className="text-xs font-semibold text-slate-400">
                              Selesai
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

