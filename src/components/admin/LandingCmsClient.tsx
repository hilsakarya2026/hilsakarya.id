"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  FileText,
  LayoutTemplate,
  Paintbrush,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { LandingConfigData } from "@/lib/defaults";

type CmsTab = "hero" | "stats" | "about" | "official" | "footer";

interface LandingCmsClientProps {
  initialConfig: LandingConfigData;
}

export default function LandingCmsClient({
  initialConfig,
}: LandingCmsClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<CmsTab>("hero");
  const [form, setForm] = useState<LandingConfigData>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/master-admin/landing-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Gagal menyimpan perubahan.",
        });
      } else {
        setFeedback({
          type: "success",
          message:
            "Landing Page berhasil diperbarui dan langsung aktif di halaman utama (/)!",
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Gangguan koneksi saat menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  }

  const tabs: { id: CmsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "hero", label: "Hero & Warna", icon: Paintbrush },
    { id: "stats", label: "Statistik & Promo", icon: BarChart3 },
    { id: "about", label: "Tentang Kami", icon: LayoutTemplate },
    { id: "official", label: "Official Statement & Kontak", icon: ShieldAlert },
    { id: "footer", label: "Footer", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Visual Landing Page CMS
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ubah seluruh teks, warna tema, statistik, dan kontak beranda secara dinamis.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <span>Preview Beranda</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: form.primaryColor || "#E60012" }}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Simpan & Terbitkan"}</span>
          </button>
        </div>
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

      {/* Live Mini Preview Strip */}
      <div
        className="rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-4"
        style={{ backgroundColor: form.secondaryColor }}
      >
        <div className="flex items-center gap-3">
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-extrabold"
            style={{ backgroundColor: form.primaryColor }}
          >
            {form.platformName.charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              Preview Tema: {form.platformName}
            </div>
            <div className="text-[11px] text-slate-600 line-clamp-1 max-w-xl">
              {form.heroTitle}
            </div>
          </div>
        </div>
        <span
          className="px-4 py-1.5 rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: form.primaryColor }}
        >
          {form.heroCtaText}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        {tab === "hero" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nama Platform
                </label>
                <input
                  type="text"
                  value={form.platformName}
                  onChange={(e) =>
                    setForm({ ...form, platformName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  URL Logo Platform (Opsional)
                </label>
                <input
                  type="url"
                  value={form.logoUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, logoUrl: e.target.value || null })
                  }
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Warna Utama (Brand Primary)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) =>
                      setForm({ ...form, primaryColor: e.target.value })
                    }
                    className="w-11 h-10 rounded-lg border border-slate-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.primaryColor}
                    onChange={(e) =>
                      setForm({ ...form, primaryColor: e.target.value })
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Warna Sekunder (Accent Background)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.secondaryColor}
                    onChange={(e) =>
                      setForm({ ...form, secondaryColor: e.target.value })
                    }
                    className="w-11 h-10 rounded-lg border border-slate-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.secondaryColor}
                    onChange={(e) =>
                      setForm({ ...form, secondaryColor: e.target.value })
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Hero Headline
              </label>
              <input
                type="text"
                value={form.heroTitle}
                onChange={(e) =>
                  setForm({ ...form, heroTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Hero Subheadline
              </label>
              <textarea
                rows={3}
                value={form.heroSubtitle}
                onChange={(e) =>
                  setForm({ ...form, heroSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Teks CTA Utama
                </label>
                <input
                  type="text"
                  value={form.heroCtaText}
                  onChange={(e) =>
                    setForm({ ...form, heroCtaText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Teks CTA Sekunder
                </label>
                <input
                  type="text"
                  value={form.heroSecondaryCtaText}
                  onChange={(e) =>
                    setForm({ ...form, heroSecondaryCtaText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  URL Gambar Hero
                </label>
                <input
                  type="url"
                  value={form.heroImageUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, heroImageUrl: e.target.value || null })
                  }
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "stats" && (
          <div className="space-y-8">
            {/* Platform Counters */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Strip Statistik Kredibilitas
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ditampilkan pada banner angka berwarna di bawah Hero.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      statsJson: [
                        ...form.statsJson,
                        { label: "Metrik Baru", value: "100+" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Angka</span>
                </button>
              </div>

              <div className="space-y-3">
                {form.statsJson.map((stat, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-slate-50 p-3 rounded-2xl border border-slate-200"
                  >
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => {
                        const next = [...form.statsJson];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, statsJson: next });
                      }}
                      placeholder="10.000+"
                      className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...form.statsJson];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm({ ...form, statsJson: next });
                      }}
                      placeholder="Toko Aktif Terdaftar"
                      className="sm:col-span-7 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                    <button
                      type="button"
                      disabled={form.statsJson.length <= 1}
                      onClick={() => {
                        setForm({
                          ...form,
                          statsJson: form.statsJson.filter((_, i) => i !== idx),
                        });
                      }}
                      className="sm:col-span-1 p-2 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 mx-auto" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Promo Cards */}
            <div className="pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Kartu Keunggulan / Promo
                  </h3>
                  <p className="text-xs text-slate-500">
                    3 kartu highlight di bawah Hero Banner.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      promoCardsJson: [
                        ...form.promoCardsJson,
                        {
                          badge: "Keunggulan",
                          title: "Judul Kartu Baru",
                          description: "Deskripsi singkat keunggulan platform.",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Kartu</span>
                </button>
              </div>

              <div className="space-y-3">
                {form.promoCardsJson.map((card, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={card.badge}
                        onChange={(e) => {
                          const next = [...form.promoCardsJson];
                          next[idx] = { ...next[idx], badge: e.target.value };
                          setForm({ ...form, promoCardsJson: next });
                        }}
                        placeholder="Badge"
                        className="w-36 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          const next = [...form.promoCardsJson];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setForm({ ...form, promoCardsJson: next });
                        }}
                        placeholder="Judul Kartu"
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            promoCardsJson: form.promoCardsJson.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={card.description}
                      onChange={(e) => {
                        const next = [...form.promoCardsJson];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setForm({ ...form, promoCardsJson: next });
                      }}
                      placeholder="Deskripsi kartu"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Judul Bagian Tentang Kami
              </label>
              <input
                type="text"
                value={form.aboutTitle}
                onChange={(e) =>
                  setForm({ ...form, aboutTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Deskripsi Tentang Platform
              </label>
              <textarea
                rows={4}
                value={form.aboutDescription}
                onChange={(e) =>
                  setForm({ ...form, aboutDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                URL Gambar Tentang Kami
              </label>
              <input
                type="url"
                value={form.aboutImageUrl ?? ""}
                onChange={(e) =>
                  setForm({ ...form, aboutImageUrl: e.target.value || null })
                }
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                Panduan 3 Langkah (How It Works)
              </h3>
              {form.howItWorksJson.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={step.step}
                      onChange={(e) => {
                        const next = [...form.howItWorksJson];
                        next[idx] = { ...next[idx], step: e.target.value };
                        setForm({ ...form, howItWorksJson: next });
                      }}
                      className="w-16 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-center"
                    />
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const next = [...form.howItWorksJson];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, howItWorksJson: next });
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold"
                    />
                  </div>
                  <input
                    type="text"
                    value={step.description}
                    onChange={(e) => {
                      const next = [...form.howItWorksJson];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setForm({ ...form, howItWorksJson: next });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "official" && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Judul Pernyataan Resmi / Anti-Penipuan
              </label>
              <input
                type="text"
                value={form.officialStatementTitle}
                onChange={(e) =>
                  setForm({ ...form, officialStatementTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Isi Pernyataan Resmi
              </label>
              <textarea
                rows={4}
                value={form.officialStatementBody}
                onChange={(e) =>
                  setForm({ ...form, officialStatementBody: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hotline Resmi
                </label>
                <input
                  type="text"
                  value={form.hotline}
                  onChange={(e) =>
                    setForm({ ...form, hotline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Jam Operasional
                </label>
                <input
                  type="text"
                  value={form.operationalHours}
                  onChange={(e) =>
                    setForm({ ...form, operationalHours: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Alamat Kantor Pusat
              </label>
              <textarea
                rows={2}
                value={form.headOfficeAddress}
                onChange={(e) =>
                  setForm({ ...form, headOfficeAddress: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Link WhatsApp (QR)
                </label>
                <input
                  type="url"
                  value={form.whatsappUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, whatsappUrl: e.target.value || null })
                  }
                  placeholder="https://wa.me/628..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Link Instagram (QR)
                </label>
                <input
                  type="url"
                  value={form.instagramUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, instagramUrl: e.target.value || null })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Link TikTok (QR)
                </label>
                <input
                  type="url"
                  value={form.tiktokUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, tiktokUrl: e.target.value || null })
                  }
                  placeholder="https://tiktok.com/@..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "footer" && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Deskripsi Footer
              </label>
              <textarea
                rows={3}
                value={form.footerDescription}
                onChange={(e) =>
                  setForm({ ...form, footerDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Teks Hak Cipta (Copyright)
              </label>
              <input
                type="text"
                value={form.copyrightText}
                onChange={(e) =>
                  setForm({ ...form, copyrightText: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

