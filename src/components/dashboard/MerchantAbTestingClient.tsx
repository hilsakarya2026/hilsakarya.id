"use client";

import React, { useState } from "react";
import { FlaskConical, Plus, Trash2, Trophy } from "lucide-react";
import type { StoreAbTest } from "@/lib/ab-testing";

interface ProductOption {
  id: string;
  name: string;
  slug: string;
}

export default function MerchantAbTestingClient({
  initialTests,
  products,
}: {
  initialTests: StoreAbTest[];
  products: ProductOption[];
}) {
  const [tests, setTests] = useState<StoreAbTest[]>(initialTests);
  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [trafficSplitA, setTrafficSplitA] = useState(50);

  const [variantAHeadline, setVariantAHeadline] = useState(
    "Promo Spesial Hari Ini · Garansi 100%"
  );
  const [variantACta, setVariantACta] = useState("Pesan Sekarang");
  const [variantABadge, setVariantABadge] = useState("Best Seller");

  const [variantBHeadline, setVariantBHeadline] = useState(
    "Diskon Terbatas + Bisa Bayar di Tempat (COD)"
  );
  const [variantBCta, setVariantBCta] = useState("Ambil Promo Sekarang");
  const [variantBBadge, setVariantBBadge] = useState("Flash Deal");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/ab-testing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          productId: productId || null,
          trafficSplitA,
          variantAHeadline,
          variantACta,
          variantABadge,
          variantBHeadline,
          variantBCta,
          variantBBadge,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat A/B test");
      } else {
        setTests(data.abTests);
        setName("");
      }
    } catch {
      setError("Gangguan jaringan");
    } finally {
      setSaving(false);
    }
  }

  async function updateTest(
    id: string,
    patch: { isActive?: boolean; trafficSplitA?: number }
  ) {
    const res = await fetch("/api/dashboard/ab-testing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setTests(data.abTests);
    }
  }

  async function deleteTest(id: string) {
    const res = await fetch(
      `/api/dashboard/ab-testing?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = await res.json();
      setTests(data.abTests);
    }
  }

  const cr = (conv: number, views: number) =>
    views > 0 ? ((conv / views) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          A/B Testing Form &amp; Traffic Distribution
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Bagi traffic pengunjung halaman produk ke Form A &amp; Form B secara
          otomatis untuk menemukan penawaran dengan rasio closing tertinggi.
        </p>
      </div>

      {/* Create Experiment Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
          <FlaskConical className="w-4 h-4 text-[#F07418]" />
          <span>Buat Eksperimen A/B Testing Baru</span>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Eksperimen
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Uji Headline Bundling vs COD"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Target Halaman Produk
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Semua Halaman Produk</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Traffic Distribution Slider */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex justify-between text-xs font-extrabold">
            <span className="text-[#102850]">Form A: {trafficSplitA}%</span>
            <span className="text-[#F07418]">
              Form B: {100 - trafficSplitA}%
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={trafficSplitA}
            onChange={(e) => setTrafficSplitA(Number(e.target.value))}
            className="w-full accent-[#F07418]"
          />
          <div className="text-[11px] text-slate-500 text-center">
            Total Traffic: 100% (otomatis terbagi saat pengunjung membuka link
            produk)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Variant A */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-[#102850]">
              Variasi Form A
            </div>
            <input
              type="text"
              required
              value={variantAHeadline}
              onChange={(e) => setVariantAHeadline(e.target.value)}
              placeholder="Headline Promo A"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={variantACta}
                onChange={(e) => setVariantACta(e.target.value)}
                placeholder="Teks Tombol CTA A"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={variantABadge}
                onChange={(e) => setVariantABadge(e.target.value)}
                placeholder="Badge A"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Variant B */}
          <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-[#F07418]">
              Variasi Form B
            </div>
            <input
              type="text"
              required
              value={variantBHeadline}
              onChange={(e) => setVariantBHeadline(e.target.value)}
              placeholder="Headline Promo B"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={variantBCta}
                onChange={(e) => setVariantBCta(e.target.value)}
                placeholder="Teks Tombol CTA B"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                type="text"
                value={variantBBadge}
                onChange={(e) => setVariantBBadge(e.target.value)}
                placeholder="Badge B"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Aktifkan Eksperimen A/B"}</span>
        </button>
      </form>

      {/* Active Experiments & Live Conversion Comparison */}
      <div className="space-y-4">
        {tests.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Belum ada eksperimen A/B Testing. Buat eksperimen pertama Anda di
            atas untuk mulai mengukur variasi form terbaik.
          </div>
        ) : (
          tests.map((t) => {
            const crA = Number(cr(t.variantA.conversions, t.variantA.views));
            const crB = Number(cr(t.variantB.conversions, t.variantB.views));
            const winner =
              t.variantA.views + t.variantB.views >= 2
                ? crA > crB
                  ? "A"
                  : crB > crA
                  ? "B"
                  : null
                : null;
            const targetProd = products.find((p) => p.id === t.productId);

            return (
              <div
                key={t.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold text-[#102850]">
                        {t.name}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          t.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {t.isActive ? "Aktif" : "Dijeda"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Target: {targetProd ? targetProd.name : "Semua Produk"} ·
                      Split {t.trafficSplitA}% / {100 - t.trafficSplitA}%
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateTest(t.id, { isActive: !t.isActive })}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {t.isActive ? "Jeda" : "Aktifkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTest(t.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label={`Hapus ${t.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: "A" as const, data: t.variantA, split: t.trafficSplitA },
                    { key: "B" as const, data: t.variantB, split: 100 - t.trafficSplitA },
                  ].map((v) => {
                    const isWinner = winner === v.key;
                    return (
                      <div
                        key={v.key}
                        className={`rounded-2xl border p-4 space-y-2 ${
                          isWinner
                            ? "border-emerald-300 bg-emerald-50/40"
                            : "border-slate-200 bg-slate-50/60"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#102850]">
                            Variasi {v.key} ({v.split}% Traffic)
                          </span>
                          {isWinner && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                              <Trophy className="w-3 h-3" />
                              Unggul
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold text-slate-800">
                          &ldquo;{v.data.headline}&rdquo;
                        </div>
                        <div className="text-[11px] text-slate-500">
                          CTA: <strong>{v.data.ctaText}</strong>
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-center">
                          <div>
                            <div className="text-[10px] text-slate-500">Views</div>
                            <div className="text-sm font-black text-[#102850]">
                              {v.data.views}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-500">Order</div>
                            <div className="text-sm font-black text-[#F07418]">
                              {v.data.conversions}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-500">CR %</div>
                            <div className="text-sm font-black text-emerald-700">
                              {cr(v.data.conversions, v.data.views)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

