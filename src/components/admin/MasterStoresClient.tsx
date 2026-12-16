"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ExternalLink,
  Power,
  Search,
  ShieldCheck,
  Store as StoreIcon,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface AdminStoreItem {
  id: string;
  name: string;
  slug: string;
  themeColor: string;
  isVerified: boolean;
  isActive: boolean;
  isPublished: boolean;
  plan: "FREE" | "PRO";
  subscriptionTier: "personal" | "business" | "enterprise";
  workspaceMode: "STOREFRONT" | "POS" | "HYBRID";
  customDomain: string | null;
  ownerName: string;
  ownerEmail: string;
  productCount: number;
  orderCount: number;
  totalRevenue: number;
  createdAt: string;
}

export default function MasterStoresClient({
  initialStores,
}: {
  initialStores: AdminStoreItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  const stores = initialStores;

  const filtered = stores.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q) ||
      s.ownerEmail.toLowerCase().includes(q)
    );
  });

  async function toggleField(
    id: string,
    field: "isVerified" | "isActive" | "isPublished" | "subscriptionTier",
    nextValue: boolean | "personal" | "business" | "enterprise"
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/master-admin/stores/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102850] tracking-tight">
            Manajemen Merchant, Toko &amp; Paket
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Atur paket Personal/Business/Enterprise, verifikasi badge toko resmi, pantau omzet valid, dan kelola status etalase.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama toko, slug, email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Toko</th>
                <th className="py-3.5 px-4">Pemilik</th>
                <th className="py-3.5 px-4">Produk / Order</th>
                <th className="py-3.5 px-4">Total Omzet</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-400 text-xs"
                  >
                    <StoreIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Tidak ada toko ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((store) => (
                  <tr key={store.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: store.themeColor }}
                        />
                        <span className="font-bold text-slate-900">
                          {store.name}
                        </span>
                        {store.isVerified && (
                          <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-600">
                        /s/{store.slug} · {store.workspaceMode}
                        {store.customDomain ? ` · ${store.customDomain}` : ""}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {store.ownerName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {store.ownerEmail}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 font-semibold">
                      {store.productCount} produk · {store.orderCount} order
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-900">
                      {formatRupiah(store.totalRevenue)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          store.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {store.isActive ? "Aktif" : "Ditangguhkan"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          aria-label={`Paket langganan ${store.name}`}
                          value={store.subscriptionTier}
                          disabled={busyId === store.id}
                          onChange={(e) =>
                            toggleField(
                              store.id,
                              "subscriptionTier",
                              e.target.value as
                                | "personal"
                                | "business"
                                | "enterprise"
                            )
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-colors cursor-pointer ${
                            store.subscriptionTier === "enterprise"
                              ? "bg-amber-50 border-amber-300 text-amber-800"
                              : store.subscriptionTier === "business"
                              ? "bg-[#102850] border-[#102850] text-white"
                              : "bg-white border-slate-200 text-slate-700"
                          }`}
                        >
                          <option value="personal" className="text-slate-900 bg-white">
                            PERSONAL
                          </option>
                          <option value="business" className="text-slate-900 bg-white">
                            BUSINESS
                          </option>
                          <option value="enterprise" className="text-slate-900 bg-white">
                            ENTERPRISE
                          </option>
                        </select>

                        <button
                          type="button"
                          disabled={busyId === store.id}
                          onClick={() =>
                            toggleField(
                              store.id,
                              "isVerified",
                              !store.isVerified
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            store.isVerified
                              ? "bg-sky-50 border-sky-200 text-sky-700"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>
                            {store.isVerified ? "Verified" : "Verifikasi"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === store.id}
                          onClick={() =>
                            toggleField(store.id, "isActive", !store.isActive)
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            store.isActive
                              ? "bg-white border-red-200 text-red-600 hover:bg-red-50"
                              : "bg-emerald-600 border-emerald-600 text-white"
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{store.isActive ? "Suspend" : "Aktifkan"}</span>
                        </button>

                        <Link
                          href={`/s/${store.slug}`}
                          target="_blank"
                          className="p-2 rounded-full border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          title="Buka Etalase"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

