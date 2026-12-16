"use client";

import React, { useState } from "react";
import {
  Bell,
  CheckCircle2,
  ExternalLink,
  History,
  MessageSquare,
  Save,
  Send,
} from "lucide-react";
import type {
  AutomationLogItem,
  StoreAutomationConfig,
} from "@/lib/automations";

export interface AutomationQueueOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export default function MerchantAutomationsClient({
  initialConfig,
  initialLogs,
  pendingOrders,
  completedOrders,
  hasServerWaKey,
}: {
  initialConfig: StoreAutomationConfig;
  initialLogs: AutomationLogItem[];
  pendingOrders: AutomationQueueOrder[];
  completedOrders: AutomationQueueOrder[];
  hasServerWaKey: boolean;
}) {
  const [tab, setTab] = useState<"templates" | "queue" | "logs">("templates");
  const [cfg, setCfg] = useState<StoreAutomationConfig>(initialConfig);
  const [logs, setLogs] = useState<AutomationLogItem[]>(initialLogs);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendFeedback, setSendFeedback] = useState<{
    orderCode: string;
    sentViaServer: boolean;
    manualWaUrl: string | null;
  } | null>(null);

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/dashboard/automations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      if (res.ok) {
        setSavedMsg("Template pesan otomasi berhasil disimpan!");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSendNow(
    order: AutomationQueueOrder,
    type: "FOLLOWUP" | "UPSELL"
  ) {
    setSendingId(order.id);
    setSendFeedback(null);
    try {
      const res = await fetch("/api/dashboard/automations/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, type }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.log) {
          setLogs((prev) => [data.log, ...prev].slice(0, 50));
        }
        setSendFeedback({
          orderCode: order.orderCode,
          sentViaServer: Boolean(data.sentViaServer),
          manualWaUrl: data.manualWaUrl ?? null,
        });
      }
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Automasi Pesan WA &amp; Email
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Atur template ucapan selamat datang, follow-up pesanan belum bayar,
            dan up-selling repeat order secara otomatis.
          </p>
        </div>

        <span
          className={`self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-extrabold border ${
            hasServerWaKey
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          {hasServerWaKey
            ? "● Server WA Gateway Aktif"
            : "● Mode Siap Pakai (Fallback WA Link + Siap API Key Server)"}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "templates", label: "Template Pesan", icon: MessageSquare },
          {
            id: "queue",
            label: `Antrean Follow-Up (${pendingOrders.length + completedOrders.length})`,
            icon: Bell,
          },
          { id: "logs", label: `Riwayat Kirim (${logs.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                active
                  ? "bg-[#102850] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "templates" && (
        <form onSubmit={handleSaveConfig} className="space-y-5">
          {savedMsg && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div className="rounded-2xl bg-sky-50/70 border border-sky-200 px-4 py-3 text-xs text-slate-700">
            Variabel dinamis yang didukung:{" "}
            <code className="font-mono font-bold text-[#102850]">{"{{nama}}"}</code>,{" "}
            <code className="font-mono font-bold text-[#102850]">{"{{orderCode}}"}</code>,{" "}
            <code className="font-mono font-bold text-[#102850]">{"{{total}}"}</code>,{" "}
            <code className="font-mono font-bold text-[#102850]">{"{{toko}}"}</code>.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Welcome */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#102850]">
                  1. Pesan Ucapan Selamat Datang (Order Masuk)
                </h2>
                <input
                  type="checkbox"
                  checked={cfg.welcomeEnabled}
                  onChange={(e) =>
                    setCfg((p) => ({ ...p, welcomeEnabled: e.target.checked }))
                  }
                  className="accent-[#F07418] w-4 h-4"
                />
              </div>
              <textarea
                rows={4}
                value={cfg.welcomeTemplate}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, welcomeTemplate: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
              />
            </div>

            {/* Follow-up */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#102850]">
                  2. Pesan Follow-Up (Order Belum Bayar)
                </h2>
                <input
                  type="checkbox"
                  checked={cfg.followupEnabled}
                  onChange={(e) =>
                    setCfg((p) => ({ ...p, followupEnabled: e.target.checked }))
                  }
                  className="accent-[#F07418] w-4 h-4"
                />
              </div>
              <textarea
                rows={4}
                value={cfg.followupTemplate}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, followupTemplate: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
              />
            </div>

            {/* Upsell */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#102850]">
                  3. Pesan Up-Selling / Repeat Order
                </h2>
                <input
                  type="checkbox"
                  checked={cfg.upsellEnabled}
                  onChange={(e) =>
                    setCfg((p) => ({ ...p, upsellEnabled: e.target.checked }))
                  }
                  className="accent-[#F07418] w-4 h-4"
                />
              </div>
              <textarea
                rows={4}
                value={cfg.upsellTemplate}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, upsellTemplate: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
              />
            </div>

            {/* Email */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#102850]">
                  4. Email Transaksional Otomatis
                </h2>
                <input
                  type="checkbox"
                  checked={cfg.emailEnabled}
                  onChange={(e) =>
                    setCfg((p) => ({ ...p, emailEnabled: e.target.checked }))
                  }
                  className="accent-[#F07418] w-4 h-4"
                />
              </div>
              <label className="block text-xs font-bold text-slate-600">
                Subjek Email Konfirmasi
              </label>
              <input
                type="text"
                value={cfg.emailSubject}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, emailSubject: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F07418] text-white text-xs font-extrabold shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Template Otomasi"}</span>
          </button>
        </form>
      )}

      {tab === "queue" && (
        <div className="space-y-5">
          {sendFeedback && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="font-bold text-emerald-800">
                {sendFeedback.sentViaServer
                  ? `Pesan untuk ${sendFeedback.orderCode} berhasil dikirim otomatis via Server WA Gateway!`
                  : `Pesan untuk ${sendFeedback.orderCode} sudah dicatat. Karena WA Gateway API Key belum diisi di .env, klik tombol di kanan untuk kirim cepat via WhatsApp:`}
              </div>
              {sendFeedback.manualWaUrl && !sendFeedback.sentViaServer && (
                <a
                  href={sendFeedback.manualWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white font-extrabold"
                >
                  <span>Buka WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#102850]">
              Pesanan Menunggu Pembayaran (Siap Follow-Up)
            </h2>
            {pendingOrders.length === 0 ? (
              <p className="text-sm text-slate-500">
                Tidak ada pesanan tertunda saat ini.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-[#102850]">
                        {o.customerName}{" "}
                        <span className="font-mono text-xs text-slate-400">
                          #{o.orderCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {o.customerPhone || "Tanpa HP"} · Rp{" "}
                        {o.totalAmount.toLocaleString("id-ID")}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={sendingId === o.id}
                      onClick={() => handleSendNow(o, "FOLLOWUP")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F07418] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {sendingId === o.id ? "Mengirim..." : "Kirim Follow-Up"}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#102850]">
              Pesanan Selesai (Siap Up-Selling / Repeat Order)
            </h2>
            {completedOrders.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada pesanan selesai.
              </p>
            ) : (
              <div className="space-y-2.5">
                {completedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-[#102850]">
                        {o.customerName}{" "}
                        <span className="font-mono text-xs text-slate-400">
                          #{o.orderCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {o.customerPhone || "Tanpa HP"} · Rp{" "}
                        {o.totalAmount.toLocaleString("id-ID")}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={sendingId === o.id}
                      onClick={() => handleSendNow(o, "UPSELL")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {sendingId === o.id ? "Mengirim..." : "Kirim Up-Sell"}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "logs" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#102850]">
            Riwayat Pengiriman Otomasi
          </h2>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada riwayat pengiriman pesan otomasi.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-extrabold text-[#102850]">
                      {l.customerName}
                    </span>{" "}
                    <span className="font-mono text-slate-400">
                      #{l.orderCode}
                    </span>
                    <div className="text-slate-500">
                      {l.type} · {l.channel}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        l.status === "SENT"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {l.status === "SENT" ? "Terkirim Server" : "Link Manual"}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(l.sentAt).toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

