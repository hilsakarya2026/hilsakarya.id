"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Wallet } from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

interface PayoutRow {
  id: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: string;
  notes: string | null;
  createdAt: string;
}

export default function MerchantPayoutCard({
  availableBalance: initialBalance,
  defaultBank,
  initialPayouts,
}: {
  availableBalance: number;
  defaultBank: {
    bankName?: string;
    accountNumber?: string;
    accountHolder?: string;
  };
  initialPayouts: PayoutRow[];
}) {
  const [balance, setBalance] = useState(initialBalance);
  const [payouts, setPayouts] = useState<PayoutRow[]>(initialPayouts);
  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState(defaultBank.bankName ?? "");
  const [accountNumber, setAccountNumber] = useState(
    defaultBank.accountNumber ?? ""
  );
  const [accountHolder, setAccountHolder] = useState(
    defaultBank.accountHolder ?? ""
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const numericAmount = Number(amount.replace(/\D/g, "")) || 0;
      const res = await fetch("/api/dashboard/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          bankName,
          accountNumber,
          accountHolder,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengajukan pencairan");
        return;
      }
      setPayouts((prev) => [data.payout, ...prev]);
      setBalance((prev) => Math.max(0, prev - numericAmount));
      setAmount("");
      setNotes("");
      setSuccess("Pengajuan pencairan dana berhasil dicatat!");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Penerimaan Dana &amp; Pencairan Saldo (COD / Gateway)
            </h2>
            <p className="text-xs text-slate-500">
              Ajukan pencairan dana pesanan terkonfirmasi ke rekening bank toko Anda.
            </p>
          </div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl text-right">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Saldo Siap Cair
          </div>
          <div className="text-lg font-black text-emerald-700">
            {formatRupiah(balance)}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nominal Cair (Rp)
          </label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={amount}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "");
              setAmount(digits ? Number(digits).toLocaleString("id-ID") : "");
            }}
            placeholder="Min. 10.000"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Bank Tujuan
          </label>
          <input
            type="text"
            required
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="BCA / BRI / Mandiri"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nomor Rekening
          </label>
          <input
            type="text"
            required
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="1234567890"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Atas Nama
          </label>
          <input
            type="text"
            required
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            placeholder="Nama Pemilik"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || balance < 10000}
          className="py-2.5 px-4 rounded-xl bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-40 cursor-pointer"
        >
          {submitting ? "Mengajukan..." : "Ajukan Pencairan"}
        </button>
      </form>

      {payouts.length > 0 && (
        <div className="space-y-2 pt-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>Riwayat Pencairan Dana</span>
          </div>
          <div className="space-y-2">
            {payouts.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-extrabold text-slate-900">
                    {formatRupiah(p.amount)}
                  </span>{" "}
                  → <span className="font-bold">{p.bankName}</span>{" "}
                  <span className="font-mono text-slate-600">
                    {p.accountNumber}
                  </span>{" "}
                  (a.n. {p.accountHolder})
                  <div className="text-[11px] text-slate-500">
                    {formatDateTimeID(p.createdAt)}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    p.status === "PROCESSED"
                      ? "bg-emerald-100 text-emerald-700"
                      : p.status === "REJECTED"
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

