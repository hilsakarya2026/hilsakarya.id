"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Search,
  StickyNote,
  TrendingUp,
  Users,
} from "lucide-react";

export interface CrmCustomerRow {
  key: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  orderCount: number;
  ltv: number;
  lastOrderAt: string;
  note: string;
  reminderDate: string;
}

export default function MerchantCustomersClient({
  initialCustomers,
  arpu,
  repeatRate,
}: {
  initialCustomers: CrmCustomerRow[];
  arpu: number;
  repeatRate: number;
}) {
  const [customers, setCustomers] = useState<CrmCustomerRow[]>(initialCustomers);
  const [query, setQuery] = useState("");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [reminderDraft, setReminderDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, query]);

  function openEditor(c: CrmCustomerRow) {
    setEditingKey(c.key);
    setNoteDraft(c.note);
    setReminderDraft(c.reminderDate);
  }

  async function saveCustomerNote(customerKey: string) {
    setSavingNote(true);
    try {
      const res = await fetch("/api/dashboard/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerKey,
          note: noteDraft,
          reminderDate: reminderDraft,
        }),
      });
      if (res.ok) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.key === customerKey
              ? { ...c, note: noteDraft, reminderDate: reminderDraft }
              : c
          )
        );
        setEditingKey(null);
      }
    } finally {
      setSavingNote(false);
    }
  }

  function exportCsv(mode: "meta_ltv" | "google_contacts") {
    const rows =
      mode === "meta_ltv"
        ? [
            ["email", "phone", "fn", "ct", "value"],
            ...customers.map((c) => [
              c.email,
              c.phone,
              c.name,
              c.city,
              String(c.ltv),
            ]),
          ]
        : [
            ["Name", "Phone 1 - Value", "E-mail 1 - Value", "Notes"],
            ...customers.map((c) => [
              `${c.name} [${c.orderCount}x Order]`,
              c.phone,
              c.email,
              `LTV Rp ${c.ltv.toLocaleString("id-ID")} | ${c.city}`,
            ]),
          ];

    const escapeCsvCell = (raw: unknown) => {
      const str = String(raw ?? "");
      const safe = /^[=+\-@\t\r]/.test(str.trimStart()) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const csv = rows
      .map((r) => r.map((cell) => escapeCsvCell(cell)).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      mode === "meta_ltv"
        ? "hilsakarya-meta-custom-audience-ltv.csv"
        : "hilsakarya-google-contacts.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function toWaLink(phone: string) {
    const digits = phone.replace(/\D/g, "");
    const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    return `https://wa.me/${normalized}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            CRM Pelanggan, ARPU &amp; LTV
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Data pelanggan real-time dari seluruh transaksi toko Anda — siap
            follow-up WA, catatan CS, dan ekspor Custom Audience.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportCsv("meta_ltv")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Meta Audience (LTV)</span>
          </button>
          <button
            type="button"
            onClick={() => exportCsv("google_contacts")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-[#102850] text-xs font-extrabold hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#F07418]" />
            <span>Export Google Contacts</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Users className="w-4 h-4 text-[#102850]" />
            <span>Total Pelanggan Unik</span>
          </div>
          <div className="text-2xl font-black text-[#102850] mt-1">
            {customers.length.toLocaleString("id-ID")}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <TrendingUp className="w-4 h-4 text-[#F07418]" />
            <span>ARPU / ARPC (Rata-rata Belanja)</span>
          </div>
          <div className="text-2xl font-black text-[#F07418] mt-1">
            Rp {arpu.toLocaleString("id-ID")}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">
            Repeat Order Rate (&ge; 2x Transaksi)
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {repeatRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Search & Customer List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, nomor WA, email, atau kota..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Belum ada data pelanggan tercatat dari pesanan online.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => {
              const isEditing = editingKey === c.key;
              return (
                <div
                  key={c.key}
                  className="rounded-2xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#102850]">
                          {c.name}
                        </span>
                        {c.orderCount >= 2 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                            Repeat Buyer · {c.orderCount}x
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {c.phone || "Tanpa HP"}
                        {c.email ? ` · ${c.email}` : ""}
                        {c.city ? ` · ${c.city}` : ""}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-right mr-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase">
                          Lifetime Value (LTV)
                        </div>
                        <div className="text-sm font-black text-[#F07418]">
                          Rp {c.ltv.toLocaleString("id-ID")}
                        </div>
                      </div>

                      {c.phone && (
                        <>
                          <a
                            href={toWaLink(c.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            title="Chat WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <a
                            href={`tel:${c.phone}`}
                            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                            title="Telepon"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        </>
                      )}
                      {c.email && (
                        <a
                          href={`mailto:${c.email}`}
                          className="p-2 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100"
                          title="Kirim Email"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingKey(null) : openEditor(c)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#102850] hover:bg-slate-50 cursor-pointer"
                      >
                        <StickyNote className="w-3.5 h-3.5 text-[#F07418]" />
                        <span>Catatan &amp; Reminder</span>
                      </button>
                    </div>
                  </div>

                  {c.note && !isEditing && (
                    <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-3.5 py-2 text-xs text-amber-950">
                      <strong>Catatan CS:</strong> {c.note}
                      {c.reminderDate && (
                        <span className="ml-2 font-bold text-[#F07418]">
                          (Reminder: {c.reminderDate})
                        </span>
                      )}
                    </div>
                  )}

                  {isEditing && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                      <textarea
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Tulis catatan interaksi atau preferensi customer..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="date"
                          value={reminderDraft}
                          onChange={(e) => setReminderDraft(e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                        <button
                          type="button"
                          disabled={savingNote}
                          onClick={() => saveCustomerNote(c.key)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#102850] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{savingNote ? "Menyimpan..." : "Simpan"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

