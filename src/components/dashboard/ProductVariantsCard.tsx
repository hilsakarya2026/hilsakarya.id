"use client";

import React, { useState } from "react";
import { CheckCircle2, Layers, Plus, Save, Trash2 } from "lucide-react";
import type {
  ProductVariantGroup,
  ProductVariantsMap,
} from "@/lib/product-variants";

interface SimpleProduct {
  id: string;
  name: string;
}

export default function ProductVariantsCard({
  products,
  initialVariantsMap,
}: {
  products: SimpleProduct[];
  initialVariantsMap: ProductVariantsMap;
}) {
  const [variantsMap, setVariantsMap] =
    useState<ProductVariantsMap>(initialVariantsMap);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id ?? ""
  );
  const [groups, setGroups] = useState<
    { label: string; optionsText: string }[]
  >(() => {
    const first = products[0]?.id
      ? initialVariantsMap[products[0].id] ?? []
      : [];
    return first.length > 0
      ? first.map((g) => ({ label: g.label, optionsText: g.options.join(", ") }))
      : [{ label: "Ukuran", optionsText: "S, M, L, XL" }];
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function handleSelectProduct(pid: string) {
    setSelectedProductId(pid);
    setSavedMsg(null);
    const existing = variantsMap[pid] ?? [];
    setGroups(
      existing.length > 0
        ? existing.map((g) => ({
            label: g.label,
            optionsText: g.options.join(", "),
          }))
        : [{ label: "Ukuran", optionsText: "" }]
    );
  }

  async function handleSave() {
    if (!selectedProductId) return;
    setSaving(true);
    setSavedMsg(null);
    const cleaned: ProductVariantGroup[] = groups
      .map((g) => ({
        label: g.label.trim(),
        options: g.optionsText
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
      }))
      .filter((g) => g.label.length > 0 && g.options.length > 0);

    try {
      const res = await fetch("/api/dashboard/products/variants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: selectedProductId, groups: cleaned }),
      });
      if (res.ok) {
        const data = await res.json();
        setVariantsMap(data.variantsMap);
        setSavedMsg("Varian produk berhasil disimpan dan langsung aktif di halaman order!");
      }
    } finally {
      setSaving(false);
    }
  }

  if (products.length === 0) return null;

  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-orange-50 text-[#F07418] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-[#102850]">
              Varian Produk (Ukuran, Warna, Rasa)
            </h2>
            <p className="text-xs text-slate-500">
              Tambahkan pilihan varian agar pembeli bisa memilih langsung di form
              order produk.
            </p>
          </div>
        </div>

        <select
          value={selectedProductId}
          onChange={(e) => handleSelectProduct(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-[#102850]"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {variantsMap[p.id]?.length
                ? ` (${variantsMap[p.id].length} grup)`
                : ""}
            </option>
          ))}
        </select>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="space-y-3">
        {groups.map((g, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
          >
            <input
              type="text"
              value={g.label}
              onChange={(e) =>
                setGroups((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, label: e.target.value } : item
                  )
                )
              }
              placeholder="Nama Varian (cth: Ukuran)"
              className="sm:col-span-4 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
            />
            <input
              type="text"
              value={g.optionsText}
              onChange={(e) =>
                setGroups((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, optionsText: e.target.value } : item
                  )
                )
              }
              placeholder="Pilihan dipisah koma (cth: S, M, L, XL)"
              className="sm:col-span-7 px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                setGroups((prev) => prev.filter((_, i) => i !== idx))
              }
              className="sm:col-span-1 p-2 rounded-xl text-rose-600 hover:bg-rose-50 justify-self-end cursor-pointer"
              aria-label="Hapus grup varian"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() =>
            setGroups((prev) => [...prev, { label: "", optionsText: "" }])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-[#102850] hover:bg-slate-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Grup Varian</span>
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5 text-[#F07418]" />
          <span>{saving ? "Menyimpan..." : "Simpan Varian Produk"}</span>
        </button>
      </div>
    </section>
  );
}

