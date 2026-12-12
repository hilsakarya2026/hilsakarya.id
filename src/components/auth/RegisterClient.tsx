"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Store,
  Tag,
  User,
} from "lucide-react";

const CATEGORIES = [
  "Kuliner & Minuman (F&B)",
  "Fashion & Aksesoris",
  "Sembako & Retail",
  "Kriya & Produk Lokal",
  "Elektronik & Gadget",
  "Kesehatan & Kecantikan",
  "Jasa & Lainnya",
];

function previewSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

export default function RegisterClient({
  platformName,
  primaryColor,
}: {
  platformName: string;
  primaryColor: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [storeName, setStoreName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceMode, setWorkspaceMode] = useState<
    "HYBRID" | "STOREFRONT" | "POS"
  >("HYBRID");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const slugPreview = useMemo(
    () => previewSlug(storeName || name || "toko-anda"),
    [storeName, name]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          whatsappNumber: whatsappNumber.trim(),
          storeName: storeName.trim(),
          category,
          email: email.trim(),
          password,
          workspaceMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pendaftaran gagal.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Toko berhasil dibuat! Mengarahkan ke dashboard pemilik...");

      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        router.replace("/login");
        return;
      }

      router.replace(workspaceMode === "POS" ? "/pos" : "/dashboard");
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight"
          style={{ color: primaryColor }}
        >
          <img
            src="/logo-mark.png"
            alt={platformName}
            className="w-11 h-11 object-contain"
          />
          <span>{platformName}</span>
        </Link>
        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Daftar Toko Gratis (Khusus Pemilik Usaha)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Satu akun untuk etalase toko online, kasir POS offline-first, dan manajemen karyawan.
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-7 px-6 sm:px-9 shadow-xl shadow-slate-900/5 rounded-3xl border border-slate-200/80">
          <div className="mb-5 rounded-2xl bg-blue-50/80 border border-blue-200/70 px-4 py-3 text-xs text-[#102850] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#F07418] shrink-0 mt-0.5" />
            <span>
              <strong>Khusus Pemilik Usaha.</strong> Karyawan kasir tidak perlu mendaftar di sini — cukup masuk lewat{" "}
              <Link href="/pos" className="underline font-bold text-[#F07418]">
                Aplikasi Kasir POS (/pos)
              </Link>{" "}
              menggunakan Username &amp; PIN yang Anda buat di Dashboard.
            </span>
          </div>

          {error && (
            <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nama Pemilik
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nomor WhatsApp Toko
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="081234567890"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Toko / Usaha
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Contoh: Kedai Kopi Nusantara"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Link etalase toko Anda:{" "}
                <span className="font-bold text-[#102850]">
                  hilsakarya.id/s/{slugPreview || "toko-anda"}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kategori Usaha
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Mode Workspace Awal
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "HYBRID", title: "Hybrid", desc: "Online + Kasir" },
                    { id: "STOREFRONT", title: "Toko Online", desc: "Etalase & WA" },
                    { id: "POS", title: "Kasir POS", desc: "Offline-First" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWorkspaceMode(opt.id)}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      workspaceMode === opt.id
                        ? "border-[#F07418] bg-orange-50/70"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">
                      {opt.title}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pemilik@toko.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-full text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "#F07418" }}
            >
              <span>{loading ? "Membuat Toko..." : "Buat Toko Gratis Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Sudah punya akun pemilik toko?{" "}
            <Link
              href="/login"
              className="font-bold text-[#102850] hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          <Link href="/" className="font-semibold hover:underline">
            &larr; Kembali ke Beranda {platformName}
          </Link>
        </p>
      </div>
    </div>
  );
}

