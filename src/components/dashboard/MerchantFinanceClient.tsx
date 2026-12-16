"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

interface ExpenseItem {
  id: string;
  title: string;
  category: string;
  amount: number;
  notes: string | null;
  incurredAt: string;
}

export default function MerchantFinanceClient({
  summary,
  initialExpenses,
}: {
  summary: {
    onlineRevenue: number;
    onlineOrders: number;
    posRevenue: number;
    posOrders: number;
    totalCogs: number;
  };
  initialExpenses: ExpenseItem[];
}) {
  const router = useRouter();
  const [expenses, setExpenses] = useState(initialExpenses);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Operasional");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalRevenue = summary.onlineRevenue + summary.posRevenue;
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRevenue - summary.totalCogs - totalExpenses;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          amount: Number(amount),
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan pengeluaran");
      } else {
        setExpenses((prev) => [
          {
            ...data.expense,
            incurredAt:
              data.expense.incurredAt ?? new Date().toISOString(),
          },
          ...prev,
        ]);
        setTitle("");
        setAmount("");
        setNotes("");
        router.refresh();
      }
    } catch {
      setError("Gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/dashboard/expenses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Keuangan & Arus Kas
        </h1>
        <p className="text-sm font-medium text-slate-600 mt-0.5">
          Rekap pemasukan Storefront Online + Kasir POS, pencatatan pengeluaran,
          dan laba bersih usaha Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-600">
              Omzet Online ({summary.onlineOrders})
            </span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {formatRupiah(summary.onlineRevenue)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-600">
              Omzet Kasir POS ({summary.posOrders})
            </span>
            <ArrowUpRight className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900">
            {formatRupiah(summary.posRevenue)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-600">
              Total HPP Modal
            </span>
            <ArrowDownRight className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-lg font-extrabold text-slate-800">
            {formatRupiah(summary.totalCogs)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-600">
              Pengeluaran &amp; Iklan
            </span>
            <ArrowDownRight className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-lg font-extrabold text-red-600">
            {formatRupiah(totalExpenses)}
          </div>
        </div>

        <div className="bg-[#102850] text-white rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-white/80">
              Laba Bersih Aktual
            </span>
            <Wallet className="w-4 h-4 text-[#F07418]" />
          </div>
          <div className="text-lg font-extrabold text-[#FFB37A]">
            {formatRupiah(netProfit)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
        >
          <h2 className="text-sm font-extrabold text-slate-900">
            Catat Pengeluaran Baru
          </h2>
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Keterangan *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Belanja bahan baku, listrik"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Operasional">Operasional</option>
                <option value="Biaya Iklan (Meta/TikTok Ads)">
                  Biaya Iklan (Meta/TikTok Ads)
                </option>
                <option value="Bahan Baku">Bahan Baku</option>
                <option value="Packaging">Packaging</option>
                <option value="Gaji & Staf">Gaji & Staf</option>
                <option value="Pengiriman">Pengiriman</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominal (IDR) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="No. nota atau keterangan tambahan"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Pengeluaran"}</span>
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900">
              Riwayat Pengeluaran
            </h2>
          </div>
          {expenses.length === 0 ? (
            <div className="p-10 text-center text-xs font-medium text-slate-500">
              Belum ada pengeluaran tercatat.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {exp.title}
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      {exp.category} · {formatDateTimeID(exp.incurredAt)}
                      {exp.notes ? ` · ${exp.notes}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-red-600">
                      -{formatRupiah(exp.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(exp.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

