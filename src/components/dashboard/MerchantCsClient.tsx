"use client";

import React, { useState } from "react";
import {
  Headphones,
  MessageCircle,
  Plus,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";

interface CsAgentItem {
  id: string;
  name: string;
  whatsappNumber: string;
  isActive: boolean;
  weight: number;
  assignedCount: number;
  orderCount: number;
}

export default function MerchantCsClient({
  storeName,
  fallbackWa,
  initialAgents,
}: {
  storeName: string;
  fallbackWa: string;
  initialAgents: CsAgentItem[];
}) {
  const [agents, setAgents] = useState<CsAgentItem[]>(initialAgents);
  const [name, setName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [weight, setWeight] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/dashboard/cs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsappNumber,
          weight: Number(weight) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambahkan CS");
        return;
      }
      setAgents((prev) => [
        { ...data.agent, orderCount: 0 },
        ...prev,
      ]);
      setName("");
      setWhatsappNumber("");
      setWeight("1");
      setSuccess(`CS "${data.agent.name}" berhasil ditambahkan ke CS Rotator!`);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(agent: CsAgentItem) {
    const res = await fetch(`/api/dashboard/cs/${agent.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !agent.isActive }),
    });
    if (res.ok) {
      setAgents((prev) =>
        prev.map((a) =>
          a.id === agent.id ? { ...a, isActive: !a.isActive } : a
        )
      );
    }
  }

  async function handleDelete(agent: CsAgentItem) {
    if (!confirm(`Hapus agen CS "${agent.name}"?`)) return;
    const res = await fetch(`/api/dashboard/cs/${agent.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAgents((prev) => prev.filter((a) => a.id !== agent.id));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F07418]">
          <Headphones className="w-3.5 h-3.5" />
          <span>CS Rotator Otomatis</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
          Tim Customer Service (CS) &amp; Pembagian Order
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Order masuk dari Etalase &amp; Sales Page <strong>{storeName}</strong> otomatis dibagikan secara merata ke WhatsApp tim CS aktif sesuai bobot rotasi.
          {fallbackWa && (
            <>
              {" "}
              Jika belum ada CS, order otomatis masuk ke WA toko utama (<span className="font-mono font-bold">{fallbackWa}</span>).
            </>
          )}
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 h-fit shadow-xs"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Plus className="w-5 h-5 text-[#F07418]" />
            <span>Tambah Agen CS</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama CS
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: CS Rina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nomor WhatsApp CS
            </label>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="081234567890"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bobot Rotasi (1–10)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Bobot 2 berarti menerima 2x lebih banyak order dibanding CS bobot 1.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#F07418] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Menyimpan..." : "Tambah ke CS Rotator"}
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">
            Daftar CS &amp; Distribusi Order ({agents.length})
          </h2>

          {agents.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-2xl">
              Belum ada agen CS. Tambahkan 2 atau lebih CS untuk mengaktifkan rotasi otomatis.
            </div>
          ) : (
            <div className="space-y-3">
              {agents.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {a.name}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          a.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {a.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        {a.whatsappNumber}
                      </span>
                      <span>•</span>
                      <span>Bobot: <strong>{a.weight}x</strong></span>
                      <span>•</span>
                      <span>Order Ditangani: <strong>{a.orderCount}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleActive(a)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        a.isActive
                          ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {a.isActive ? (
                        <>
                          <UserX className="w-3.5 h-3.5" />
                          <span>Nonaktifkan</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Aktifkan</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(a)}
                      className="p-1.5 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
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

