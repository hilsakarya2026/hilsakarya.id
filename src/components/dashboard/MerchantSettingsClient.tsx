"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  LayoutGrid,
  Save,
  Smartphone,
  Trash2,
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
  workspaceMode: "STOREFRONT" | "POS" | "HYBRID";
  isPublished: boolean;
  isStorefrontPublic: boolean;
  plan: "FREE" | "PRO";
  customDomain: string;
}

export default function MerchantSettingsClient({
  initialStore,
}: {
  initialStore: StoreSettingsData;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hintEnablePos = searchParams.get("hint") === "enable-pos";
  const [form, setForm] = useState(initialStore);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [domainInput, setDomainInput] = useState(initialStore.customDomain);
  const [domainSaving, setDomainSaving] = useState(false);
  const [domainInfo, setDomainInfo] = useState<{
    customDomain: string | null;
    verified: boolean;
    dnsGuide: { type: string; name: string; value: string; notes: string } | null;
  } | null>(null);
  const [domainMsg, setDomainMsg] = useState<string | null>(null);

  async function handleSaveDomain(e: React.FormEvent) {
    e.preventDefault();
    setDomainSaving(true);
    setDomainMsg(null);
    try {
      const res = await fetch("/api/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domainInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDomainMsg(data.error || "Gagal menyimpan custom domain.");
      } else {
        setDomainInfo({
          customDomain: data.customDomain,
          verified: data.verified,
          dnsGuide: data.dnsGuide,
        });
        setDomainMsg("Custom domain berhasil disimpan! Silakan atur DNS di bawah.");
        router.refresh();
      }
    } catch {
      setDomainMsg("Gangguan jaringan saat mendaftarkan domain.");
    } finally {
      setDomainSaving(false);
    }
  }

  async function handleCheckDomain() {
    setDomainSaving(true);
    setDomainMsg(null);
    try {
      const res = await fetch("/api/domains");
      const data = await res.json();
      if (res.ok) {
        setDomainInfo({
          customDomain: data.customDomain,
          verified: data.verified,
          dnsGuide: data.dnsGuide,
        });
        setDomainMsg(
          data.verified
            ? "Domain terverifikasi aktif!"
            : "Domain belum terverifikasi. Pastikan DNS sudah diarahkan."
        );
      }
    } finally {
      setDomainSaving(false);
    }
  }

  async function handleRemoveDomain() {
    setDomainSaving(true);
    try {
      const res = await fetch("/api/domains", { method: "DELETE" });
      if (res.ok) {
        setDomainInput("");
        setDomainInfo(null);
        setDomainMsg("Custom domain dihapus.");
        router.refresh();
      }
    } finally {
      setDomainSaving(false);
    }
  }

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
          workspaceMode: form.workspaceMode,
          isPublished: form.isPublished,
          isStorefrontPublic: form.isStorefrontPublic,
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
      {hintEnablePos && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-900">
          Mode toko Anda saat ini hanya <strong>STOREFRONT</strong>. Ubah{" "}
          <strong>Mode Kerja (Workspace Mode)</strong> ke <strong>POS</strong>{" "}
          atau <strong>HYBRID</strong> di bawah lalu klik Simpan untuk membuka
          Kasir POS.
        </div>
      )}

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

        {/* Workspace Mode & Publikasi */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Mode Kerja (Workspace Mode)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    id: "STOREFRONT",
                    title: "Storefront Online",
                    desc: "Fokus toko online & checkout WA",
                  },
                  {
                    id: "POS",
                    title: "Kasir POS",
                    desc: "Fokus kasir lapangan offline-first",
                  },
                  {
                    id: "HYBRID",
                    title: "Hybrid (Keduanya)",
                    desc: "Storefront + POS tersinkronisasi",
                  },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      workspaceMode: m.id,
                      isStorefrontPublic: m.id === "POS" ? false : true,
                    })
                  }
                  className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                    form.workspaceMode === m.id
                      ? "border-[#F07418] bg-orange-50/60"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">
                    {m.title}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                    {m.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm({ ...form, isPublished: e.target.checked })
                }
                className="rounded border-slate-300"
              />
              Publikasikan Toko di Direktori
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isStorefrontPublic}
                onChange={(e) =>
                  setForm({ ...form, isStorefrontPublic: e.target.checked })
                }
                className="rounded border-slate-300"
              />
              Aktifkan Halaman Storefront Publik (/s/{form.slug})
            </label>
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

      {/* Custom Domain Manager (PRO) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-50 text-[#F07418]">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Custom Domain Toko
              </h2>
              <p className="text-xs font-medium text-slate-600">
                Hubungkan domain sendiri (misal: tokoanda.com) via Vercel Domains API.
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              form.plan === "PRO"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Paket {form.plan}
          </span>
        </div>

        {form.plan !== "PRO" ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-900">
            Fitur Custom Domain eksklusif untuk akun <strong>PRO</strong>. Hubungi
            Admin hilsakarya.id untuk mengaktifkan paket PRO pada toko Anda.
          </div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleSaveDomain} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="contoh: tokoanda.com atau shop.tokoanda.com"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                disabled={domainSaving || !domainInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-[#102850] text-white text-xs font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {domainSaving ? "Memproses..." : "Hubungkan Domain"}
              </button>
              {form.customDomain && (
                <>
                  <button
                    type="button"
                    onClick={handleCheckDomain}
                    disabled={domainSaving}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cek Verifikasi
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveDomain}
                    disabled={domainSaving}
                    className="p-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Hapus Domain"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </form>

            {domainMsg && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs font-semibold text-slate-700">
                {domainMsg}
              </div>
            )}

            {domainInfo?.dnsGuide && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                <div className="font-extrabold text-slate-900">
                  Panduan Konfigurasi DNS ({domainInfo.verified ? "Terverifikasi" : "Menunggu DNS"})
                </div>
                <p className="text-slate-600 font-medium">{domainInfo.dnsGuide.notes}</p>
                <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-slate-200 font-mono text-[11px]">
                  <div>
                    <div className="text-slate-500 font-sans font-bold">Type</div>
                    <div className="font-bold text-slate-900">{domainInfo.dnsGuide.type}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 font-sans font-bold">Name</div>
                    <div className="font-bold text-slate-900">{domainInfo.dnsGuide.name}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 font-sans font-bold">Value</div>
                    <div className="font-bold text-slate-900 break-all">{domainInfo.dnsGuide.value}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

