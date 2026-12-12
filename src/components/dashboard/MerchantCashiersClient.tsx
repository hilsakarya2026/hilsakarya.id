"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  RefreshCw,
  ScanBarcode,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

interface CashierRow {
  id: string;
  name: string;
  username: string;
  isActive: boolean;
  permissions: {
    canStockOpname?: boolean;
    canPrintBarcode?: boolean;
    canManageShifts?: boolean;
  };
  createdAt: string;
  stats: {
    attendances: number;
    shifts: number;
    orders: number;
  };
}

export default function MerchantCashiersClient({
  storeName,
  storeEmail,
  initialPairingCode,
  initialCashiers,
}: {
  storeName: string;
  storeEmail: string;
  initialPairingCode: string;
  initialCashiers: CashierRow[];
}) {
  const [cashiers, setCashiers] = useState<CashierRow[]>(initialCashiers);
  const [pairingCode, setPairingCode] = useState(initialPairingCode);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [canStockOpname, setCanStockOpname] = useState(true);
  const [canPrintBarcode, setCanPrintBarcode] = useState(true);
  const [canManageShifts, setCanManageShifts] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [resetPinId, setResetPinId] = useState<string | null>(null);
  const [newPin, setNewPin] = useState("");
  const [regenerating, setRegenerating] = useState(false);

  async function handleRegenerateCode() {
    if (!confirm("Buat kode pairing baru? Perangkat baru akan menggunakan kode terbaru ini.")) {
      return;
    }
    setRegenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/cashiers", { method: "PATCH" });
      const data = await res.json();
      if (res.ok && data.devicePairingCode) {
        setPairingCode(data.devicePairingCode);
        setSuccess(`Kode pairing baru berhasil dibuat: ${data.devicePairingCode}`);
      } else {
        setError(data.error || "Gagal membuat kode pairing baru");
      }
    } finally {
      setRegenerating(false);
    }
  }

  function copyCode() {
    if (!pairingCode) return;
    navigator.clipboard?.writeText(pairingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleAddCashier(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/dashboard/cashiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username,
          pin,
          permissions: {
            canStockOpname,
            canPrintBarcode,
            canManageShifts,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambah karyawan kasir");
        return;
      }

      setCashiers((prev) => [
        {
          ...data.cashier,
          stats: { attendances: 0, shifts: 0, orders: 0 },
        },
        ...prev,
      ]);
      setName("");
      setUsername("");
      setPin("");
      setSuccess(
        `Akun kasir "${data.cashier.name}" (@${data.cashier.username}) berhasil dibuat!`
      );
    } catch {
      setError("Gangguan jaringan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(c: CashierRow) {
    setError(null);
    const res = await fetch(`/api/dashboard/cashiers/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) {
      setCashiers((prev) =>
        prev.map((row) =>
          row.id === c.id ? { ...row, isActive: !row.isActive } : row
        )
      );
    }
  }

  async function handleResetPin(id: string) {
    if (!/^\d{4,6}$/.test(newPin)) {
      setError("PIN baru harus 4–6 digit angka.");
      return;
    }
    setError(null);
    const res = await fetch(`/api/dashboard/cashiers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: newPin }),
    });
    if (res.ok) {
      setResetPinId(null);
      setNewPin("");
      setSuccess("PIN kasir berhasil diperbarui!");
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Gagal memperbarui PIN");
    }
  }

  async function handleDelete(c: CashierRow) {
    if (!confirm(`Hapus akun kasir "${c.name}" (@${c.username})?`)) return;
    const res = await fetch(`/api/dashboard/cashiers/${c.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCashiers((prev) => prev.filter((row) => row.id !== c.id));
      setSuccess(`Akun kasir ${c.name} telah dihapus.`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Karyawan Kasir &amp; PIN
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Atur akun kasir yang bisa login di perangkat POS <strong>{storeName}</strong> secara online maupun offline.
          </p>
        </div>
        <Link
          href="/pos"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#102850] text-white text-xs font-extrabold shadow-sm hover:opacity-95"
        >
          <ScanBarcode className="w-4 h-4 text-[#F07418]" />
          <span>Buka Aplikasi Kasir POS</span>
        </Link>
      </div>

      {/* Device Pairing Card */}
      <div className="bg-gradient-to-r from-[#102850] to-[#1a3a70] text-white rounded-3xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
              <ShieldCheck className="w-4 h-4" />
              Kode Aktivasi Perangkat Kasir (Pairing 1x)
            </div>
            <h2 className="text-lg font-extrabold">
              Hubungkan HP / Tablet / PC Kasir ke Toko Anda
            </h2>
            <p className="text-xs text-slate-200 max-w-xl">
              Buka <code className="bg-white/15 px-1.5 py-0.5 rounded font-bold">/pos</code> di perangkat kasir, lalu masukkan Kode Pairing di samping (atau Email Pemilik: <span className="font-semibold text-white">{storeEmail}</span>) satu kali saja. Setelah terhubung, kasir login harian cukup pakai Username &amp; PIN meski internet mati.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 shrink-0">
            <span className="font-mono text-xl font-black tracking-widest text-white">
              {pairingCode || "BELUM ADA"}
            </span>
            <button
              type="button"
              onClick={copyCode}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              title="Salin Kode Pairing"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              type="button"
              disabled={regenerating}
              onClick={() => void handleRegenerateCode()}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer disabled:opacity-50"
              title="Buat Kode Pairing Baru"
            >
              <RefreshCw className={`w-4 h-4 ${regenerating ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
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
        {/* Form Tambah Kasir */}
        <form
          onSubmit={handleAddCashier}
          className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 h-fit shadow-xs"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Plus className="w-5 h-5 text-[#F07418]" />
            <span>Tambah Karyawan Kasir</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lengkap Karyawan
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Siti Kasir"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#F07418]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Username Login Kasir
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))
              }
              placeholder="contoh: kasir_siti"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#F07418]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              PIN Kasir (4–6 Digit Angka)
            </label>
            <input
              type="password"
              inputMode="numeric"
              required
              minLength={4}
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Contoh: 1234"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest focus:outline-none focus:border-[#F07418]"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-bold text-slate-700">Izin Fitur POS</div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={canStockOpname}
                onChange={(e) => setCanStockOpname(e.target.checked)}
                className="rounded accent-[#F07418]"
              />
              <span>Izinkan Stok Opname</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={canPrintBarcode}
                onChange={(e) => setCanPrintBarcode(e.target.checked)}
                className="rounded accent-[#F07418]"
              />
              <span>Izinkan Cetak Label Barcode</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={canManageShifts}
                onChange={(e) => setCanManageShifts(e.target.checked)}
                className="rounded accent-[#F07418]"
              />
              <span>Izinkan Buka &amp; Tutup Shift Kas</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#F07418] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Menyimpan..." : "Simpan Akun Kasir"}
          </button>
        </form>

        {/* Daftar Kasir */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Users className="w-5 h-5 text-[#102850]" />
              <span>Daftar Karyawan Kasir ({cashiers.length})</span>
            </div>
          </div>

          {cashiers.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-500 border border-dashed border-slate-200 rounded-2xl">
              Belum ada akun karyawan kasir. Tambahkan kasir pertama di formulir sebelah kiri.
            </div>
          ) : (
            <div className="space-y-3">
              {cashiers.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">
                        {c.name}
                      </span>
                      <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                        @{c.username}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          c.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      <span>{c.stats.attendances} absensi</span>
                      <span>•</span>
                      <span>{c.stats.shifts} shift</span>
                      <span>•</span>
                      <span>{c.stats.orders} transaksi POS</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {resetPinId === c.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={6}
                          value={newPin}
                          onChange={(e) =>
                            setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                          }
                          placeholder="PIN Baru"
                          className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handleResetPin(c.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#102850] text-white text-xs font-bold cursor-pointer"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetPinId(null);
                            setNewPin("");
                          }}
                          className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setResetPinId(c.id);
                          setNewPin("");
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Reset PIN</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        c.isActive
                          ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {c.isActive ? (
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
                      onClick={() => handleDelete(c)}
                      className="p-1.5 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Hapus Kasir"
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

