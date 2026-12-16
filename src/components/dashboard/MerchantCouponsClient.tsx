"use client";

import React, { useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";
import type { StoreCoupon } from "@/lib/coupons";

export default function MerchantCouponsClient({
  initialCoupons,
}: {
  initialCoupons: StoreCoupon[];
}) {
  const [coupons, setCoupons] = useState<StoreCoupon[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("0");
  const [maxUses, setMaxUses] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          minSubtotal: Number(minSubtotal) || 0,
          maxUses: maxUses.trim() ? Number(maxUses) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat kupon");
      } else {
        setCoupons(data.coupons);
        setCode("");
        setValue("10");
        setMinSubtotal("0");
        setMaxUses("");
      }
    } catch {
      setError("Gangguan jaringan");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(coupon: StoreCoupon) {
    const res = await fetch("/api/dashboard/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/dashboard/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Kupon &amp; Kode Promo Real-Time
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Buat kupon diskon persentase atau nominal yang langsung tervalidasi di
          server saat pelanggan checkout.
        </p>
      </div>

      {/* Form Buat Kupon */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
          <Tag className="w-4 h-4 text-[#F07418]" />
          <span>Buat Kupon Baru</span>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kode Kupon
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={24}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="PROMO20"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tipe Diskon
            </label>
            <select
              value={type}
              onChange={(e) =>
                setType(e.target.value === "FIXED" ? "FIXED" : "PERCENT")
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="PERCENT">Persentase (%)</option>
              <option value="FIXED">Nominal (Rp)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nilai ({type === "PERCENT" ? "%" : "Rp"})
            </label>
            <input
              type="number"
              required
              min={1}
              max={type === "PERCENT" ? 100 : 10000000}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Min. Belanja (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={minSubtotal}
              onChange={(e) => setMinSubtotal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Batas Kuota (Opsional)
            </label>
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Tanpa batas"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Kupon"}</span>
        </button>
      </form>

      {/* Daftar Kupon Aktif */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-extrabold text-[#102850]">
          Daftar Kupon ({coupons.length})
        </h2>

        {coupons.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Belum ada kupon dibuat. Buat kode kupon pertama Anda di atas untuk
            meningkatkan konversi checkout.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-orange-50 border border-orange-200 font-mono text-sm font-extrabold text-[#F07418]">
                      {c.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        c.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {c.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-[#102850]">
                    Diskon{" "}
                    {c.type === "PERCENT"
                      ? `${c.value}%`
                      : `Rp ${c.value.toLocaleString("id-ID")}`}
                    {c.minSubtotal > 0 &&
                      ` · Min. Rp ${c.minSubtotal.toLocaleString("id-ID")}`}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Terpakai: <strong>{c.usedCount}</strong>
                    {c.maxUses ? ` / ${c.maxUses}` : " (Unlimited)"}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {c.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label={`Hapus kupon ${c.code}`}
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

