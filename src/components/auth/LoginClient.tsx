"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";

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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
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
          setError(
            "Email atau kata sandi salah. Pastikan huruf besar/kecil kata sandi sudah sesuai."
          );
        }
        setLoading(false);
        return;
      }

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
          Masuk ke Akun &amp; Toko Anda
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Khusus Pemilik Usaha &amp; Pengelola Platform. Kelola katalog, pesanan, karyawan kasir, dan keuangan.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-900/5 rounded-3xl border border-slate-200/80 sm:px-9">
          {/* [GOOGLE_OAUTH_TEMPORARILY_DISABLED] Aktifkan kembali saat sudah siap rilis publik */}

          {error && (
            <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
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
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#F07418]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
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
              className="w-full py-3.5 px-6 rounded-full text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <span>{loading ? "Memproses..." : "Masuk Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2.5 text-xs text-slate-600">
            <p>
              Belum punya toko di {platformName}?{" "}
              <Link
                href="/register"
                className="font-extrabold text-[#F07418] hover:underline"
              >
                Daftar Toko Gratis &rarr;
              </Link>
            </p>
            <p>
              Karyawan kasir toko?{" "}
              <Link
                href="/pos"
                className="font-bold text-[#102850] hover:underline"
              >
                Buka Aplikasi Kasir POS (/pos)
              </Link>
            </p>
          </div>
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
