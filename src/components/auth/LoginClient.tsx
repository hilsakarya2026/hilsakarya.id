"use client";

import React, { useState } from "react";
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
  Store,
  User,
} from "lucide-react";

interface LoginClientProps {
  platformName: string;
  primaryColor: string;
  googleEnabled: boolean;
  callbackUrl?: string;
}

export default function LoginClient({
  platformName,
  primaryColor,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  googleEnabled,
  callbackUrl,
}: LoginClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [workspaceMode, setWorkspaceMode] = useState<
    "HYBRID" | "STOREFRONT" | "POS"
  >("HYBRID");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // [GOOGLE_OAUTH_TEMPORARILY_DISABLED] Aktifkan kembali saat sudah siap rilis publik
  // const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // [GOOGLE_OAUTH_TEMPORARILY_DISABLED]
  // async function handleGoogleLogin() {
  //   setError(null);
  //   if (!googleEnabled) {
  //     setError(
  //       "Google OAuth belum dikonfigurasi di .env (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET). Anda dapat masuk dengan email & kata sandi di bawah."
  //     );
  //     return;
  //   }
  //   setGoogleLoading(true);
  //   try {
  //     await signIn("google", { callbackUrl: callbackUrl || "/dashboard" });
  //   } catch {
  //     setError("Gagal menghubungkan ke Google OAuth.");
  //     setGoogleLoading(false);
  //   }
  // }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            storeName,
            workspaceMode,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Pendaftaran gagal.");
          setLoading(false);
          return;
        }
        setSuccessMsg("Toko berhasil dibuat! Mengarahkan ke dashboard...");
      }

      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        if (result?.code === "db_unreachable") {
          setError(
            "Server database sedang tidak dapat dijangkau. Periksa koneksi internet Anda lalu coba lagi."
          );
        } else {
          setError("Email atau kata sandi salah. Pastikan huruf besar/kecil kata sandi sudah sesuai.");
        }
        setLoading(false);
        return;
      }

      // Fetch updated session (no-store) to determine RBAC redirect
      const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
      const sessionData = await sessionRes.json();
      const role = sessionData?.user?.role;
      const userWorkspace = sessionData?.user?.workspaceMode;

      if (role === "ADMIN") {
        router.replace("/master-admin");
      } else if (role === "STAFF" || userWorkspace === "POS") {
        router.replace("/pos");
      } else {
        router.replace(
          callbackUrl &&
            !callbackUrl.startsWith("/admin") &&
            !callbackUrl.startsWith("/master-admin")
            ? callbackUrl
            : "/dashboard"
        );
      }
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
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
          {mode === "login"
            ? "Masuk ke Akun & Toko Anda"
            : "Buka Toko Online Gratis"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {mode === "login"
            ? "Kelola katalog produk, pesanan pelanggan, atau CMS platform."
            : "Daftar sekarang dan dapatkan link toko siap pakai dalam 30 detik."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-900/5 rounded-3xl border border-slate-200/80 sm:px-9">
          {/* [GOOGLE_OAUTH_TEMPORARILY_DISABLED]
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-full border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 font-bold text-sm transition-all shadow-sm active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>
              {googleLoading
                ? "Menghubungkan Google..."
                : "Masuk / Daftar Toko dengan Google"}
            </span>
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400 font-semibold">
                atau masuk dengan email
              </span>
            </div>
          </div>
          */}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Masuk Email
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Daftar Toko Baru
            </button>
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
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Nama Toko / Usaha (Opsional)
                  </label>
                  <div className="relative">
                    <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="Contoh: Kopi Kenangan Senja"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Pilih Mode Workspace
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: "HYBRID",
                          title: "Hybrid",
                          desc: "Toko + Kasir",
                        },
                        {
                          id: "STOREFRONT",
                          title: "Storefront",
                          desc: "Toko Online",
                        },
                        {
                          id: "POS",
                          title: "Kasir POS",
                          desc: "Offline-First",
                        },
                      ] as const
                    ).map((opt) => {
                      const active = workspaceMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setWorkspaceMode(opt.id)}
                          className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            active
                              ? "border-[#F07418] bg-orange-50/70"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="text-xs font-extrabold text-slate-900">
                            {opt.title}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-600">
                            {opt.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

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
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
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
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-full text-white font-bold text-sm shadow-lg shadow-red-600/20 hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <span>
                {loading
                  ? "Memproses..."
                  : mode === "login"
                  ? "Masuk Sekarang"
                  : "Buat Toko Gratis"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="mt-5 text-center space-y-2 text-xs text-slate-600">
          <p>
            Karyawan kasir toko?{" "}
            <Link
              href="/pos"
              className="font-bold text-[#F07418] hover:underline"
            >
              Masuk lewat Aplikasi Kasir POS (/pos)
            </Link>
          </p>
          <p>
            <Link href="/" className="font-semibold text-slate-500 hover:underline">
              &larr; Kembali ke Beranda {platformName}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

