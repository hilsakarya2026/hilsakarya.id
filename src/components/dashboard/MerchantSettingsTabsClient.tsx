"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Globe,
  KeyRound,
  Laptop,
  Lock,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
} from "lucide-react";
import { formatDateTimeID } from "@/lib/format";

interface PosDeviceRow {
  id: string;
  deviceName: string;
  isRevoked: boolean;
  lastActiveAt: string;
  createdAt: string;
}

interface MerchantSettingsTabsProps {
  user: {
    name: string;
    email: string;
    phone: string;
    language: string;
    twoFactorEnabled: boolean;
    hasPassword: boolean;
  };
  store: {
    name: string;
    slug: string;
    themeColor: string;
    layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
    devicePairingCode: string;
  };
  initialDevices: PosDeviceRow[];
  othersPanel: React.ReactNode;
}

export default function MerchantSettingsTabsClient({
  user,
  store,
  initialDevices,
  othersPanel,
}: MerchantSettingsTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "devices" | "others">(
    "profile"
  );

  // EDIT PROFIL state
  const [name, setName] = useState(user.name);
  const [slug, setSlug] = useState(store.slug);
  const [phone, setPhone] = useState(user.phone);
  const [language, setLanguage] = useState(user.language || "id");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    user.twoFactorEnabled
  );

  // Email change section
  const [showEmailEdit, setShowEmailEdit] = useState(false);
  const [email, setEmail] = useState(user.email);

  // Password change section
  const [showPasswordEdit, setShowPasswordEdit] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // PERANGKAT state
  const [devices, setDevices] = useState<PosDeviceRow[]>(initialDevices);
  const [copiedCode, setCopiedCode] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // 1. Update User Account (name, phone, language, 2FA, optional email/password)
      const accPayload: Record<string, unknown> = {
        name: name.trim(),
        phone: phone.trim() || null,
        language,
        twoFactorEnabled,
      };
      if (showEmailEdit && email.trim().toLowerCase() !== user.email) {
        accPayload.email = email.trim().toLowerCase();
        accPayload.currentPassword = currentPassword;
      }
      if (showPasswordEdit && newPassword) {
        accPayload.newPassword = newPassword;
        accPayload.currentPassword = currentPassword;
      }

      const accRes = await fetch("/api/account/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(accPayload),
      });
      const accData = await accRes.json();
      if (!accRes.ok) {
        setError(accData.error || "Gagal menyimpan profil akun.");
        setSaving(false);
        return;
      }

      // 2. Update Store slug if changed
      const cleanSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]/g, "");
      if (cleanSlug && cleanSlug !== store.slug) {
        const storeRes = await fetch("/api/dashboard/store", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: store.name,
            slug: cleanSlug,
            themeColor: store.themeColor,
            layoutStyle: store.layoutStyle,
          }),
        });
        const storeData = await storeRes.json();
        if (!storeRes.ok) {
          setError(storeData.error || "Profil tersimpan, namun slug URL gagal diubah.");
          setSaving(false);
          return;
        }
        setSlug(storeData.store.slug);
      }

      setCurrentPassword("");
      setNewPassword("");
      setShowEmailEdit(false);
      setShowPasswordEdit(false);
      setSuccess("Profil akun & pengaturan keamanan berhasil disimpan!");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRevokeDevice(id: string) {
    if (!confirm("Cabut akses perangkat kasir ini? Perangkat harus pairing ulang untuk bisa terhubung kembali.")) {
      return;
    }
    setRevokingId(id);
    try {
      const res = await fetch(`/api/dashboard/devices/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDevices((prev) =>
          prev.map((d) => (d.id === id ? { ...d, isRevoked: true } : d))
        );
      }
    } finally {
      setRevokingId(null);
    }
  }

  function copyPairingCode() {
    if (!store.devicePairingCode) return;
    navigator.clipboard?.writeText(store.devicePairingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Pengaturan Akun, Perangkat &amp; Etalase Toko
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Kelola profil pemilik, perangkat kasir POS terhubung, serta tampilan &amp; metode pembayaran toko Anda.
        </p>
      </div>

      {/* 3-Tab Navigation (EDIT PROFIL | PERANGKAT | OTHERS) */}
      <div className="border-b border-slate-200 flex items-center gap-1 sm:gap-2 overflow-x-auto">
        {(
          [
            { id: "profile", label: "EDIT PROFIL", icon: User },
            {
              id: "devices",
              label: `PERANGKAT (${devices.filter((d) => !d.isRevoked).length})`,
              icon: Laptop,
            },
            { id: "others", label: "ETALASE, BAYAR & DOMAIN", icon: Sliders },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 text-xs font-extrabold tracking-wider border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? "border-[#102850] text-[#102850]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EDIT PROFIL — Balanced 2-Column Layout */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
        >
          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nama Lengkap Pemilik
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#F07418]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Username / URL Toko
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#F07418]"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Link publik etalase:{" "}
              <span className="font-bold text-[#102850]">
                https://hilsakarya.id/s/{slug || store.slug}
              </span>
            </p>
          </div>

          {/* Email read-only + Ganti Email button */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Email <span className="font-normal text-slate-400">digunakan untuk Login</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                readOnly={!showEmailEdit}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm ${
                  showEmailEdit
                    ? "bg-white border-[#F07418] focus:outline-none"
                    : "bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed"
                }`}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowEmailEdit((v) => !v)}
              className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{showEmailEdit ? "Batal Ganti Email" : "Ganti Email"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                No. Telepon / WhatsApp Pemilik
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62812xxxxxxxx"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#F07418]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bahasa Antarmuka
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#F07418]"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Ganti Password Toggle */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => setShowPasswordEdit((v) => !v)}
              className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {showPasswordEdit ? "Tutup Form Ganti Kata Sandi" : "Ganti Kata Sandi"}
              </span>
            </button>

            {(showEmailEdit || showPasswordEdit) && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                {user.hasPassword && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kata Sandi Saat Ini (Wajib untuk konfirmasi)
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan kata sandi sekarang"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                )}
                {showPasswordEdit && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kata Sandi Baru (Minimal 8 karakter)
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2FA Toggle */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#F07418]" />
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Two Factor Authentication (2FA)
                </div>
                <div className="text-[11px] text-slate-500">
                  Lapisan keamanan tambahan untuk akses akun pemilik toko.
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={twoFactorEnabled}
              onClick={() => setTwoFactorEnabled((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                twoFactorEnabled ? "bg-[#F07418]" : "bg-slate-200"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-[#102850] hover:opacity-95 text-white text-sm font-extrabold shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Menyimpan..." : "Simpan Profil Saya"}
          </button>
        </form>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#102850]">
              <ShieldCheck className="w-4 h-4 text-[#F07418]" />
              <span>Ringkasan Keamanan Akun</span>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span>Status Kata Sandi</span>
                <span className="font-bold text-emerald-700">
                  {user.hasPassword ? "Aktif" : "Belum Diatur"}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span>2FA Keamanan</span>
                <span className="font-bold text-slate-800">
                  {twoFactorEnabled ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span>Perangkat POS Aktif</span>
                <span className="font-bold text-[#102850]">
                  {devices.filter((d) => !d.isRevoked).length} perangkat
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#102850] to-[#1a3c74] text-white rounded-3xl p-5 shadow-sm space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Link Etalase Publik
            </div>
            <div className="text-xs font-mono bg-white/10 px-3 py-2 rounded-xl break-all">
              https://hilsakarya.id/s/{slug || store.slug}
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              Perubahan Username di sebelah kiri otomatis memperbarui alamat etalase toko Anda.
            </p>
          </div>
        </aside>
        </div>
      )}

      {/* TAB 2: PERANGKAT */}
      {activeTab === "devices" && (
        <div className="space-y-5 max-w-3xl">
          <div className="bg-[#102850] text-white rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                Kode Pairing Perangkat POS
              </div>
              <p className="text-xs text-slate-200 mt-0.5">
                Gunakan kode ini di halaman <code className="bg-white/15 px-1.5 py-0.5 rounded">/pos</code> untuk menghubungkan HP/tablet kasir baru.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-lg font-black tracking-widest bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                {store.devicePairingCode || "-"}
              </span>
              <button
                type="button"
                onClick={copyPairingCode}
                className="p-2.5 rounded-xl bg-[#F07418] text-white hover:opacity-95 cursor-pointer"
                title="Salin Kode"
              >
                {copiedCode ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Laptop className="w-5 h-5 text-[#102850]" />
                <span>Daftar Perangkat Kasir Terhubung ({devices.length})</span>
              </div>
              <Link
                href="/dashboard/cashiers"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#F07418] hover:underline"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Kelola PIN Kasir</span>
              </Link>
            </div>

            {devices.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-2xl">
                Belum ada perangkat kasir yang di-pairing menggunakan Kode Pairing. Buka <code className="font-bold">/pos</code> pada perangkat kasir Anda untuk menghubungkan.
              </div>
            ) : (
              <div className="space-y-2.5">
                {devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {dev.deviceName}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            dev.isRevoked
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {dev.isRevoked ? "Akses Dicabut" : "Aktif"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Terhubung sejak {formatDateTimeID(dev.createdAt)}
                      </div>
                    </div>

                    {!dev.isRevoked && (
                      <button
                        type="button"
                        disabled={revokingId === dev.id}
                        onClick={() => void handleRevokeDevice(dev.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cabut Akses</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: OTHERS (Tampilan, Pembayaran QRIS/Bank/COD & Custom Domain) */}
      {activeTab === "others" && <div className="space-y-8">{othersPanel}</div>}
    </div>
  );
}

