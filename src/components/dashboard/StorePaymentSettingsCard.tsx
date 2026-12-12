"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, QrCode, Truck } from "lucide-react";

interface StorePaymentProps {
  store: {
    name: string;
    slug: string;
    themeColor: string;
    layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
    qrisImageUrl: string;
    bankInfo: {
      bankName?: string;
      accountNumber?: string;
      accountHolder?: string;
    };
    codConfig: {
      enabled?: boolean;
      maxRadiusKm?: number;
      flatFee?: number;
      notes?: string;
    };
  };
}

export default function StorePaymentSettingsCard({ store }: StorePaymentProps) {
  const [qrisImageUrl, setQrisImageUrl] = useState(store.qrisImageUrl);
  const [bankName, setBankName] = useState(store.bankInfo.bankName ?? "");
  const [accountNumber, setAccountNumber] = useState(
    store.bankInfo.accountNumber ?? ""
  );
  const [accountHolder, setAccountHolder] = useState(
    store.bankInfo.accountHolder ?? ""
  );
  const [codEnabled, setCodEnabled] = useState(store.codConfig.enabled ?? true);
  const [codRadius, setCodRadius] = useState(
    String(store.codConfig.maxRadiusKm ?? 5)
  );
  const [codFee, setCodFee] = useState(String(store.codConfig.flatFee ?? 0));
  const [codNotes, setCodNotes] = useState(store.codConfig.notes ?? "");

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrMsg(null);

    try {
      const res = await fetch("/api/dashboard/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: store.name,
          slug: store.slug,
          themeColor: store.themeColor,
          layoutStyle: store.layoutStyle,
          qrisImageUrl: qrisImageUrl.trim() || null,
          bankInfo: {
            bankName: bankName.trim(),
            accountNumber: accountNumber.trim(),
            accountHolder: accountHolder.trim(),
          },
          codConfig: {
            enabled: codEnabled,
            maxRadiusKm: Number(codRadius) || 0,
            flatFee: Number(codFee) || 0,
            notes: codNotes.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrMsg(data.error || "Gagal menyimpan pengaturan pembayaran");
      } else {
        setSavedMsg(
          "Pengaturan QRIS, Transfer Bank & COD berhasil disimpan dan langsung aktif di Etalase & Kasir POS!"
        );
      }
    } catch {
      setErrMsg("Gangguan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">
          Metode Pembayaran Etalase &amp; Kasir POS (QRIS, Transfer, COD)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Gambar QRIS toko akan tampil otomatis saat pembeli memilih QRIS di etalase <code className="font-mono">/s/{store.slug}</code> maupun di layar Kasir POS.
        </p>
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

      {/* QRIS */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
          <QrCode className="w-4 h-4 text-[#F07418]" />
          <span>Gambar QRIS Toko</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL Gambar QRIS (PNG / JPG)
            </label>
            <input
              type="url"
              value={qrisImageUrl}
              onChange={(e) => setQrisImageUrl(e.target.value)}
              placeholder="https://.../qris-toko-anda.png"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#F07418]"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Tempel tautan gambar QRIS resmi toko Anda agar bisa langsung di-scan pembeli di kasir maupun etalase.
            </p>
          </div>
          {qrisImageUrl ? (
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex items-center justify-center">
              <img
                src={qrisImageUrl}
                alt="Preview QRIS Toko"
                className="w-28 h-28 object-contain"
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Transfer Bank */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
          <Building2 className="w-4 h-4 text-[#F07418]" />
          <span>Rekening Transfer Bank</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Bank / E-Wallet
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Contoh: BCA / Mandiri / BRI"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nomor Rekening
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="1234567890"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Atas Nama
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Nama Pemilik Rekening"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
        </div>
      </div>

      {/* COD */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
            <Truck className="w-4 h-4 text-[#F07418]" />
            <span>Pengaturan COD (Bayar di Tempat)</span>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={codEnabled}
              onChange={(e) => setCodEnabled(e.target.checked)}
              className="accent-[#F07418]"
            />
            <span>Aktifkan COD</span>
          </label>
        </div>

        {codEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Radius Maksimal (km)
              </label>
              <input
                type="number"
                min={0}
                value={codRadius}
                onChange={(e) => setCodRadius(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ongkir Flat COD (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={codFee}
                onChange={(e) => setCodFee(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan COD
              </label>
              <input
                type="text"
                value={codNotes}
                onChange={(e) => setCodNotes(e.target.value)}
                placeholder="Misal: Khusus area sekitar toko"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          {saving ? "Menyimpan..." : "Simpan Pengaturan Pembayaran"}
        </button>
      </div>
    </form>
  );
}

