"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ClipboardCheck, Save } from "lucide-react";
import { formatDateTimeID } from "@/lib/format";

interface OpnameProduct {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  rackLocation: string | null;
  stock: number;
}

interface OpnameHistory {
  id: string;
  notes: string | null;
  createdAt: string;
  userName: string;
  itemCount: number;
  totalDiff: number;
}

export default function PosOpnameClient({
  products,
  history,
}: {
  products: OpnameProduct[];
  history: OpnameHistory[];
}) {
  const router = useRouter();
  const [counts, setCounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, String(p.stock)]))
  );
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    try {
      const items = products.map((p) => ({
        productId: p.id,
        physicalStock: Math.max(0, Number(counts[p.id] ?? p.stock)),
      }));

      const res = await fetch("/api/pos/opname", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, items }),
      });

      if (res.ok) {
        setMsg("Stok opname berhasil disimpan dan stok sistem diperbarui!");
        setNotes("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#F07418]" />
            <span>Stok Opname Lapangan</span>
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Cocokkan stok fisik rak dengan stok sistem; selisih dihitung otomatis dan tersimpan ke riwayat audit.
          </p>
        </div>

        <button
          type="submit"
          form="opname-form"
          disabled={saving || products.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-bold shadow-md disabled:opacity-40 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Penyesuaian Stok"}</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <form
        id="opname-form"
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden"
      >
        <div className="p-4 border-b border-slate-100">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan stok opname (contoh: Opname mingguan rak depan)..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Produk &amp; Lokasi Rak</th>
                <th className="py-3 px-4 text-center">Stok Sistem</th>
                <th className="py-3 px-4 text-center">Stok Fisik</th>
                <th className="py-3 px-4 text-right">Selisih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {products.map((p) => {
                const phys = Math.max(0, Number(counts[p.id] ?? p.stock));
                const diff = phys - p.stock;
                return (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.sku || "-"} · {p.rackLocation || "Tanpa rak"}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">
                      {p.stock}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input
                        type="number"
                        min={0}
                        value={counts[p.id] ?? String(p.stock)}
                        onChange={(e) =>
                          setCounts((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        className="w-24 px-2.5 py-1.5 rounded-xl border border-slate-300 text-center font-extrabold text-sm"
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold">
                      <span
                        className={
                          diff === 0
                            ? "text-slate-400"
                            : diff > 0
                            ? "text-emerald-600"
                            : "text-red-600"
                        }
                      >
                        {diff > 0 ? `+${diff}` : diff}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </form>

      {/* Recent Opname History */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900">
          Riwayat Stok Opname
        </h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada riwayat opname.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {history.map((h) => (
              <div
                key={h.id}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-800">
                    {h.notes || "Penyesuaian Stok"} · oleh {h.userName}
                  </div>
                  <div className="text-slate-500">
                    {formatDateTimeID(h.createdAt)} · {h.itemCount} item
                  </div>
                </div>
                <span className="font-extrabold text-slate-900">
                  Total Selisih: {h.totalDiff > 0 ? `+${h.totalDiff}` : h.totalDiff}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

