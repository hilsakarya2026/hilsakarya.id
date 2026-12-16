"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Check, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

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

  // Server-backed CAPTCHA state
  const [captchaState, setCaptchaState] = useState<
    "idle" | "checking" | "verified"
  >("idle");
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  async function handleCaptchaClick() {
    if (captchaState === "verified" || captchaState === "checking") return;
    setError(null);
    setCaptchaState("checking");
    try {
      const res = await fetch("/api/auth/captcha", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data?.challengeToken) {
        setCaptchaState("idle");
        setError("Gagal memuat verifikasi keamanan. Coba lagi.");
        return;
      }
      // Small natural delay for visual confirmation
      await new Promise((r) => setTimeout(r, 420));
      setChallengeToken(data.challengeToken);
      setCaptchaState("verified");
    } catch {
      setCaptchaState("idle");
      setError("Gangguan jaringan saat verifikasi CAPTCHA.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (captchaState !== "verified" || !challengeToken) {
      setError("Silakan centang verifikasi 'Saya bukan robot' terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      // 1. Verify CAPTCHA token on server first
      const capRes = await fetch("/api/auth/verify-captcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeToken }),
      });
      const capData = await capRes.json();
      if (!capRes.ok || !capData?.ok) {
        setCaptchaState("idle");
        setChallengeToken(null);
        setError(capData?.error || "Verifikasi CAPTCHA gagal. Centang ulang.");
        setLoading(false);
        return;
      }

      // 2. Authenticate via NextAuth Credentials
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setCaptchaState("idle");
        setChallengeToken(null);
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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center py-10 px-4">
      <div className="w-full max-w-[430px] bg-white rounded-xl border border-slate-200/90 shadow-[0_12px_40px_-15px_rgba(16,40,80,0.12)] px-7 py-9 sm:px-9 sm:py-10">
        {/* Centered Brand Logo Lockup */}
        <div className="flex justify-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group"
          >
            <img
              src="/logo-mark.png"
              alt={platformName}
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
            />
            <span
              className="text-2xl font-extrabold tracking-tight"
              style={{ color: primaryColor }}
            >
              {platformName}
            </span>
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {forgotNotice && (
          <div className="mb-4 rounded-lg bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
            Untuk reset kata sandi akun toko Anda, silakan hubungi layanan resmi
            kami di{" "}
            <Link
              href="/tentang/kontak"
              className="font-extrabold text-[#102850] underline"
            >
              halaman Kontak / WhatsApp Resmi
            </Link>
            .
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full px-3.5 py-2.5 rounded-md border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#102850]/15 focus:border-[#102850] transition-colors"
            />
          </div>

          {/* Password Input with Eye Toggle */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#102850]/15 focus:border-[#102850] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* reCAPTCHA-Style Server-Verified Widget Box */}
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={handleCaptchaClick}
              className="w-full max-w-[304px] rounded-[4px] border border-[#D3D3D3] bg-[#F9F9F9] px-3.5 py-3 shadow-2xs flex items-center justify-between gap-3 hover:border-slate-400 transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-[3px] flex items-center justify-center transition-all shrink-0 ${
                    captchaState === "verified"
                      ? "bg-emerald-500 border-2 border-emerald-500 text-white"
                      : "bg-white border-2 border-[#C1C1C1]"
                  }`}
                >
                  {captchaState === "checking" ? (
                    <Loader2 className="w-4 h-4 text-[#102850] animate-spin" />
                  ) : captchaState === "verified" ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : null}
                </span>
                <span className="text-[13.5px] font-medium text-slate-800 select-none">
                  Saya bukan robot
                </span>
              </div>

              <div className="flex flex-col items-center shrink-0 text-center">
                <ShieldCheck
                  className="w-6 h-6"
                  style={{
                    color:
                      captchaState === "verified" ? "#16A34A" : primaryColor,
                  }}
                />
                <span className="text-[9px] font-semibold text-slate-500 leading-tight mt-0.5">
                  hilsaGuard
                </span>
                <span className="text-[7.5px] text-slate-400 leading-none">
                  Privasi - Persyaratan
                </span>
              </div>
            </button>
          </div>

          {/* SIGN IN Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-md text-white font-extrabold text-sm tracking-wider uppercase shadow-sm hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              {loading ? "MEMPROSES..." : "SIGN IN"}
            </button>
          </div>

          {/* Right-Aligned Forgot Password */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setForgotNotice((prev) => !prev)}
              className="text-sm font-semibold hover:underline cursor-pointer"
              style={{ color: primaryColor }}
            >
              Forgot Password?
            </button>
          </div>
        </form>

        {/* Bottom Subtle Links */}
        <div className="mt-7 pt-5 border-t border-slate-100 text-center space-y-2 text-xs text-slate-500">
          <p>
            Belum punya akun {platformName}?{" "}
            <Link
              href="/register"
              className="font-extrabold text-[#F07418] hover:underline"
            >
              Daftar Sekarang &rarr;
            </Link>
          </p>
          <p>
            Kasir toko?{" "}
            <Link
              href="/pos"
              className="font-bold text-[#102850] hover:underline"
            >
              Buka Layar POS (/pos)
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
  );
}
