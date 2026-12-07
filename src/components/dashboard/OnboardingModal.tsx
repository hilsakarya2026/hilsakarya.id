"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Store, X } from "lucide-react";
import { slugify } from "@/lib/slug-client";

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
  initialName: string;
  initialSlug: string;
  initialThemeColor: string;
  initialWhatsapp: string;
  layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
  bio: string;
}

export default function OnboardingModal({
  open,
  onClose,
  initialName,
  initialSlug,
  initialThemeColor,
  initialWhatsapp,
  layoutStyle,
  bio,
}: OnboardingModalProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [whatsapp, setWhatsapp] = useState(initialWhatsapp);
  const [themeColor, setThemeColor] = useState(initialThemeColor);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slugify(slug),
          bio,
          themeColor,
          layoutStyle,
          whatsappNumber: whatsapp || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil toko.");
        setSaving(false);
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError("Koneksi terganggu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center text-white"
              style={{ backgroundColor: themeColor }}
            >
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Selamat Datang! Atur Toko Anda
              </h2>
              <p className="text-xs text-slate-500">
                Sesuaikan nama, link etalase, dan warna brand dalam 10 detik.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Toko
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Slug Link Toko
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <span className="px-3 text-xs font-semibold text-slate-500">
                /s/
              </span>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="flex-1 px-3 py-2.5 bg-white text-sm font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                No. WhatsApp
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="62812xxxx"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Warna Tema
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-600">
                  {themeColor}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Nanti Saja
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 px-5 rounded-full text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: themeColor }}
            >
              <Store className="w-3.5 h-3.5" />
              <span>{saving ? "Menyimpan..." : "Simpan Profil Toko"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

