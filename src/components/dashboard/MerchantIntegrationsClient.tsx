"use client";

import React, { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Truck,
} from "lucide-react";

const ALL_COURIERS = [
  "JNE",
  "J&T Express",
  "SAP Express",
  "Ninja Xpress",
  "ID Express",
  "SiCepat",
  "AnterAja",
  "GoSend / Grab",
  "Kurir Toko / COD",
];

interface ServerReadinessFlags {
  payment: { MIDTRANS: boolean; XENDIT: boolean; TRIPAY: boolean };
  shipping: { RAJAONGKIR: boolean; BITESHIP: boolean };
  messaging: { FONNTE: boolean; WABLAS: boolean; ZENZIVA: boolean };
  email: { RESEND: boolean; MAILCHIMP: boolean };
  marketing: {
    META_CAPI: boolean;
    TIKTOK_EVENTS_API: boolean;
    CRM_WEBHOOK: boolean;
  };
}

interface Props {
  storeSlug: string;
  serverReadiness: ServerReadinessFlags;
  initialOriginCity: string;
  initialOriginPostalCode: string;
  initialMetaPixelId: string;
  initialTiktokPixelId: string;
  initialGtmId: string;
  initialPaymentPrefs: {
    enableQris: boolean;
    enableVa: boolean;
    enableEwallet: boolean;
    enableCod: boolean;
  };
  initialShippingConfig: {
    couriers: string[];
    codFeePercent: number;
    defaultFlatShipping: number;
  };
}

export default function MerchantIntegrationsClient({
  storeSlug,
  serverReadiness,
  initialOriginCity,
  initialOriginPostalCode,
  initialMetaPixelId,
  initialTiktokPixelId,
  initialGtmId,
  initialPaymentPrefs,
  initialShippingConfig,
}: Props) {
  const [payPrefs, setPayPrefs] = useState(initialPaymentPrefs);
  const [shippingCfg, setShippingCfg] = useState(initialShippingConfig);
  const [originCity, setOriginCity] = useState(initialOriginCity);
  const [originPostalCode, setOriginPostalCode] = useState(
    initialOriginPostalCode
  );
  const [metaPixelId, setMetaPixelId] = useState(initialMetaPixelId);
  const [tiktokPixelId, setTiktokPixelId] = useState(initialTiktokPixelId);
  const [gtmId, setGtmId] = useState(initialGtmId);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  function toggleCourier(name: string) {
    setShippingCfg((prev) => {
      const exists = prev.couriers.includes(name);
      const next = exists
        ? prev.couriers.filter((c) => c !== name)
        : [...prev.couriers, name];
      return { ...prev, couriers: next.length > 0 ? next : [name] };
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrMsg(null);
    try {
      const res = await fetch("/api/dashboard/integrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originCity,
          originPostalCode,
          metaPixelId,
          tiktokPixelId,
          gtmId,
          paymentPreferences: payPrefs,
          shippingConfig: shippingCfg,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrMsg(data.error || "Gagal menyimpan pengaturan.");
      } else {
        setSavedMsg(
          "Pengaturan pembayaran, ekspedisi, dan pixel iklan berhasil disimpan!"
        );
      }
    } catch {
      setErrMsg("Gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Layanan Pembayaran, Pengiriman &amp; Pixel
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Atur kanal pembayaran, jasa kirim, dan pelacakan iklan untuk toko{" "}
            <code className="font-mono font-bold text-[#102850]">/s/{storeSlug}</code>.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer shrink-0"
        >
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>

      {errMsg && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {errMsg}
        </div>
      )}
      {savedMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* 1. KANAL PEMBAYARAN (Server-managed Gateway — zero API key exposed) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 text-[#F07418] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Kanal Pembayaran Pembeli
              </h2>
              <p className="text-xs text-slate-500">
                Pilih metode bayar yang ditampilkan di halaman checkout toko Anda. Koneksi gateway dikelola aman di sisi server hilsakarya.id.
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            Keamanan Server
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              {
                key: "enableQris",
                title: "QRIS",
                desc: "Scan semua e-wallet & m-banking",
              },
              {
                key: "enableVa",
                title: "Transfer / Virtual Account",
                desc: "BCA, BRI, BNI, Mandiri",
              },
              {
                key: "enableEwallet",
                title: "E-Wallet",
                desc: "GoPay, OVO, DANA, ShopeePay",
              },
              {
                key: "enableCod",
                title: "COD (Bayar di Tempat)",
                desc: "Bayar tunai saat paket diterima",
              },
            ] as const
          ).map((item) => {
            const active = payPrefs[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  setPayPrefs((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                }
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#102850] bg-slate-50 ring-2 ring-[#102850]/10"
                    : "border-slate-200 opacity-65 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">
                    {item.title}
                  </span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      active ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. PENGIRIMAN & EKSPEDISI */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Pengiriman, Cek Ongkir &amp; Ekspedisi
            </h2>
            <p className="text-xs text-slate-500">
              Ongkir dihitung otomatis di halaman checkout berdasarkan berat produk dan kota tujuan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kota Asal Pengiriman
            </label>
            <input
              type="text"
              value={originCity}
              onChange={(e) => setOriginCity(e.target.value)}
              placeholder="Contoh: Bogor"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kode Pos Asal
            </label>
            <input
              type="text"
              value={originPostalCode}
              onChange={(e) => setOriginPostalCode(e.target.value)}
              placeholder="Contoh: 16630"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tarif Dasar per Kg (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={shippingCfg.defaultFlatShipping}
              onChange={(e) =>
                setShippingCfg((s) => ({
                  ...s,
                  defaultFlatShipping: Number(e.target.value) || 0,
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Biaya Admin COD (%)
            </label>
            <input
              type="number"
              min={0}
              max={20}
              step="0.5"
              value={shippingCfg.codFeePercent}
              onChange={(e) =>
                setShippingCfg((s) => ({
                  ...s,
                  codFeePercent: Number(e.target.value) || 0,
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-700 mb-2">
            Ekspedisi yang Tersedia untuk Pembeli
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_COURIERS.map((c) => {
              const selected = shippingCfg.couriers.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCourier(c)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#102850] text-white border-[#102850]"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TRACKING PIXEL IKLAN */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Pelacakan Iklan (Pixel ID Opsional)
            </h2>
            <p className="text-xs text-slate-500">
              Cukup masukkan ID Pixel publik Anda (tanpa token/API key) untuk melacak konversi iklan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Meta (Facebook) Pixel ID
            </label>
            <input
              type="text"
              value={metaPixelId}
              onChange={(e) => setMetaPixelId(e.target.value)}
              placeholder="Contoh: 123456789012345"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              TikTok Pixel ID
            </label>
            <input
              type="text"
              value={tiktokPixelId}
              onChange={(e) => setTiktokPixelId(e.target.value)}
              placeholder="Contoh: C9ABCDEF123456"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Google Tag Manager (GTM) ID
            </label>
            <input
              type="text"
              value={gtmId}
              onChange={(e) => setGtmId(e.target.value)}
              placeholder="Contoh: GTM-XXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
        </div>
      </section>

      {/* 4. READ-ONLY SERVER-SIDE API INTEGRATION READINESS (ZERO KEYS IN FRONTEND) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Status Konektor Otomasi &amp; Gateway (Server-Side Only)
            </h2>
            <p className="text-xs text-slate-500">
              Seluruh API Key pihak ketiga disimpan eksklusif di server (<code>.env</code>) dan tidak pernah dikirim ke browser.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              group: "Payment Processor",
              items: [
                { name: "Midtrans", active: serverReadiness.payment.MIDTRANS },
                { name: "Xendit", active: serverReadiness.payment.XENDIT },
                { name: "Tripay", active: serverReadiness.payment.TRIPAY },
              ],
            },
            {
              group: "Logistik & COD API",
              items: [
                { name: "Biteship", active: serverReadiness.shipping.BITESHIP },
                { name: "RajaOngkir", active: serverReadiness.shipping.RAJAONGKIR },
              ],
            },
            {
              group: "Messages Automation (WA/SMS)",
              items: [
                { name: "Fonnte WA", active: serverReadiness.messaging.FONNTE },
                { name: "Wablas WA", active: serverReadiness.messaging.WABLAS },
                { name: "Zenziva", active: serverReadiness.messaging.ZENZIVA },
              ],
            },
            {
              group: "Email Marketing",
              items: [
                { name: "Resend", active: serverReadiness.email.RESEND },
                { name: "Mailchimp", active: serverReadiness.email.MAILCHIMP },
              ],
            },
            {
              group: "Conversion API & CRM",
              items: [
                { name: "Meta CAPI", active: serverReadiness.marketing.META_CAPI },
                { name: "TikTok Events", active: serverReadiness.marketing.TIKTOK_EVENTS_API },
                { name: "CRM / Google Contacts", active: serverReadiness.marketing.CRM_WEBHOOK },
              ],
            },
          ].map((block) => (
            <div
              key={block.group}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2"
            >
              <div className="text-xs font-extrabold text-[#102850]">
                {block.group}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {block.items.map((item) => (
                  <span
                    key={item.name}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      item.active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white text-slate-500 border-slate-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.active ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
