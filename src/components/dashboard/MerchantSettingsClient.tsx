"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  LayoutGrid,
  Save,
  Smartphone,
} from "lucide-react";
import { slugify } from "@/lib/slug-client";

interface StoreSettingsData {
  name: string;
  slug: string;
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  themeColor: string;
  layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
  whatsappNumber: string;
}

export default function MerchantSettingsClient({
  initialStore,
}: {
  initialStore: StoreSettingsData;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initialStore);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/dashboard/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: slugify(form.slug),
          bio: form.bio || null,
          logoUrl: form.logoUrl || null,
          bannerUrl: form.bannerUrl || null,
          themeColor: form.themeColor,
          layoutStyle: form.layoutStyle,
          whatsappNumber: form.whatsappNumber || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Gagal menyimpan pengaturan.",
        });
      } else {
        setFeedback({
          type: "success",
          message: "Tampilan dan profil toko berhasil diperbarui!",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", message: "Gangguan jaringan." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Tampilan & Profil Toko
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Atur identitas visual, tata letak etalase, warna brand, dan kontak WhatsApp.
          </p>
        </div>

        <a
          href={`/s/${form.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <span>Lihat Etalase</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nama Toko *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Slug URL Toko *
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <span className="px-3 text-xs font-semibold text-slate-500">
                /s/
              </span>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) =>
                  setForm({ ...form, slug: slugify(e.target.value) })
                }
                className="flex-1 px-3 py-2.5 bg-white text-sm font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Bio / Deskripsi Singkat Toko
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nomor WhatsApp Merchant
            </label>
            <input
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              placeholder="6281234567890"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Warna Tema Etalase
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.themeColor}
                onChange={(e) =>
                  setForm({ ...form, themeColor: e.target.value })
                }
                className="w-11 h-10 rounded-lg border border-slate-200 cursor-pointer"
              />
              <input
                type="text"
                value={form.themeColor}
                onChange={(e) =>
                  setForm({ ...form, themeColor: e.target.value })
                }
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              URL Logo / Avatar Toko
            </label>
            <input
              type="url"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              URL Banner Toko
            </label>
            <input
              type="url"
              value={form.bannerUrl}
              onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Gaya Tampilan Etalase
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, layoutStyle: "LINK_BIO_MOBILE" })
              }
              className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                form.layoutStyle === "LINK_BIO_MOBILE"
                  ? "border-red-500 bg-red-50/40"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Smartphone className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Link-in-Bio Mobile (480px)
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Ringkas seperti Lynk.id, optimal untuk bio Instagram & TikTok.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setForm({ ...form, layoutStyle: "RETAIL_GRID" })}
              className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${
                form.layoutStyle === "RETAIL_GRID"
                  ? "border-red-500 bg-red-50/40"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <LayoutGrid className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Retail Catalog Grid
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Tampilan lebar responsif 2–4 kolom untuk katalog produk lengkap.
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-white shadow-md cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: form.themeColor }}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Toko"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

