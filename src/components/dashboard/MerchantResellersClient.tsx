"use client";

import React, { useState } from "react";
import { Copy, Plus, Share2, Trash2 } from "lucide-react";
import type { StoreReseller } from "@/lib/resellers";

export interface ResellerWithStats extends StoreReseller {
  orderCount: number;
  totalSales: number;
  totalCommission: number;
}

export default function MerchantResellersClient({
  storeSlug,
  initialResellers,
}: {
  storeSlug: string;
  initialResellers: ResellerWithStats[];
}) {
  const [resellers, setResellers] =
    useState<ResellerWithStats[]>(initialResellers);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("10");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/resellers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          code: code.trim().toUpperCase(),
          commissionPercent: Number(commissionPercent) || 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambah reseller");
      } else {
        const added: ResellerWithStats = {
          ...data.reseller,
          orderCount: 0,
          totalSales: 0,
          totalCommission: 0,
        };
        setResellers((prev) => [added, ...prev]);
        setName("");
        setPhone("");
        setCode("");
        setCommissionPercent("10");
      }
    } catch {
      setError("Gangguan jaringan");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(
      `/api/dashboard/resellers?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setResellers((prev) => prev.filter((r) => r.id !== id));
    }
  }

  function copyReferralLink(r: ResellerWithStats) {
    if (typeof window === "undefined") return;
    const link = `${window.location.origin}/s/${storeSlug}?ref=${encodeURIComponent(r.code)}`;
    navigator.clipboard?.writeText(link);
    setCopiedId(r.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Sistem Reseller &amp; Afiliasi Real-Time
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Bagikan link referral unik ke mitra reseller. Setiap transaksi yang
          masuk dari link mereka otomatis tercatat komisi dan omzetnya.
        </p>
      </div>

      {/* Add Reseller Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
          <Share2 className="w-4 h-4 text-[#F07418]" />
          <span>Tambah Mitra Reseller</span>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Reseller"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="tel"
            required
            minLength={8}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="No. WhatsApp"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            required
            minLength={3}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Kode (cth: RES-SARI)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase"
          />
          <input
            type="number"
            required
            min={1}
            max={50}
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
            placeholder="Komisi (%)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Tambah Reseller"}</span>
        </button>
      </form>

      {/* Reseller List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-extrabold text-[#102850]">
          Mitra Reseller Aktif ({resellers.length})
        </h2>

        {resellers.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada reseller terdaftar. Tambahkan reseller pertama Anda di
            atas untuk memperluas kanal penjualan.
          </p>
        ) : (
          <div className="space-y-3">
            {resellers.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#102850]">
                      {r.name}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-orange-50 text-[#F07418] font-mono text-[11px] font-extrabold">
                      ?ref={r.code}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      Komisi {r.commissionPercent}%
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    WA: {r.phone} · <strong>{r.orderCount}</strong> order ·
                    Omzet Rp {r.totalSales.toLocaleString("id-ID")} · Komisi{" "}
                    <strong className="text-emerald-700">
                      Rp {r.totalCommission.toLocaleString("id-ID")}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyReferralLink(r)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#102850] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedId === r.id ? "Link Disalin!" : "Salin Link"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label={`Hapus ${r.name}`}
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
  );
}

