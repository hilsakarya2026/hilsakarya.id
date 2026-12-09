"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";

interface AccountSecurityCardProps {
  initialName: string;
  initialEmail: string;
  hasPassword: boolean;
  allowEmailChange?: boolean;
  title?: string;
  subtitle?: string;
}

export default function AccountSecurityCard({
  initialName,
  initialEmail,
  hasPassword: initialHasPassword,
  allowEmailChange = true,
  title = "Keamanan Akun & Kata Sandi",
  subtitle = "Perbarui nama, alamat email login, atau ubah kata sandi akun Anda.",
}: AccountSecurityCardProps) {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [hasPassword, setHasPassword] = useState(initialHasPassword);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword && newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        message: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/account/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          ...(allowEmailChange ? { email } : {}),
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Gagal menyimpan perubahan akun.",
        });
      } else {
        setHasPassword(Boolean(data.user?.hasPassword));
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        await update();
        router.refresh();
        setFeedback({
          type: "success",
          message: "Pengaturan akun & kata sandi berhasil diperbarui!",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi gangguan jaringan. Silakan coba lagi.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
      <div className="flex items-start gap-3">
        <span className="p-2.5 rounded-2xl bg-[#102850] text-[#F07418] shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
          <p className="text-xs font-medium text-slate-600 mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl p-3.5 text-xs font-bold flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.type === "success" && (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#F07418]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Alamat Email Login
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                disabled={!allowEmailChange}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 disabled:bg-slate-50 disabled:text-slate-500 focus:outline-none focus:border-[#F07418]"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#102850]">
            <KeyRound className="w-4 h-4 text-[#F07418]" />
            <span>
              {hasPassword
                ? "Ubah Kata Sandi (Opsional — kosongkan jika tidak ingin mengubah)"
                : "Buat Kata Sandi Login Email (Akun Google OAuth)"}
            </span>
          </div>

          {hasPassword && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kata Sandi Saat Ini{" "}
                <span className="text-slate-500 font-medium">
                  (wajib diisi jika mengubah email atau kata sandi)
                </span>
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#F07418]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showCurrent ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  minLength={newPassword ? 8 : undefined}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#F07418]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                type={showNew ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#F07418]"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#102850] hover:bg-[#1a3a70] text-white text-xs font-extrabold shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#F07418]" />
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Akun"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

