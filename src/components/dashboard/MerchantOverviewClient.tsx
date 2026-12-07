"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Copy,
  DollarSign,
  ExternalLink,
  Package,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";
import OnboardingModal from "./OnboardingModal";

interface OverviewOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

interface MerchantOverviewClientProps {
  store: {
    id: string;
    name: string;
    slug: string;
    bio: string;
    themeColor: string;
    layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
    whatsappNumber: string;
    isVerified: boolean;
    isActive: boolean;
  };
  stats: {
    productCount: number;
    orderCount: number;
    revenue: number;
  };
  recentOrders: OverviewOrder[];
}

export default function MerchantOverviewClient({
  store,
  stats,
  recentOrders,
}: MerchantOverviewClientProps) {
  const [manualModalOpen, setManualModalOpen] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const dismissKey = `hk_onboarded_${store.id}`;
  const alreadyDismissed = useSyncExternalStore(
    (onStoreChange) => {
      const handler = () => onStoreChange();
      window.addEventListener("storage", handler);
      window.addEventListener("hk-onboarding-change", handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener("hk-onboarding-change", handler);
      };
    },
    () => localStorage.getItem(dismissKey) === "1",
    () => true
  );

  const onboardingOpen =
    manualModalOpen !== null
      ? manualModalOpen
      : !alreadyDismissed && store.name.startsWith("Toko ");

  function closeOnboarding() {
    localStorage.setItem(dismissKey, "1");
    window.dispatchEvent(new Event("hk-onboarding-change"));
    setManualModalOpen(false);
  }

  function copyLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(
        `${window.location.origin}/s/${store.slug}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {store.name}
            </h1>
            {store.isVerified && (
              <BadgeCheck className="w-5 h-5 text-sky-500" />
            )}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola katalog, tema etalase, dan pesanan pelanggan Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setManualModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Atur Cepat</span>
          </button>

          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold text-white shadow-sm"
            style={{ backgroundColor: store.themeColor }}
          >
            <span>+ Tambah Produk</span>
          </Link>
        </div>
      </div>

      {/* Shareable Store Link Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Tautan Etalase Link-in-Bio Anda
          </div>
          <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
            /s/{store.slug}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? "Tersalin!" : "Salin Link"}</span>
          </button>
          <Link
            href={`/s/${store.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: store.themeColor }}
          >
            <span>Buka Toko</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              Total Pendapatan
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {formatRupiah(stats.revenue)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              Pesanan Masuk
            </span>
            <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats.orderCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">
              Produk Katalog
            </span>
            <span className="p-2 rounded-xl bg-red-50 text-red-600">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats.productCount}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Pesanan Terbaru
          </h2>
          <Link
            href="/dashboard/orders"
            className="text-xs font-bold hover:underline"
            style={{ color: store.themeColor }}
          >
            Kelola Semua
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Belum ada pesanan masuk. Bagikan link toko Anda ke media sosial!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {order.orderNumber} · {order.customerName}
                  </div>
                  <div className="text-xs text-slate-400">
                    {order.paymentMethod} · {formatDateTimeID(order.createdAt)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-slate-900">
                    {formatRupiah(order.totalAmount)}
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <OnboardingModal
        open={onboardingOpen}
        onClose={closeOnboarding}
        initialName={store.name}
        initialSlug={store.slug}
        initialThemeColor={store.themeColor}
        initialWhatsapp={store.whatsappNumber}
        layoutStyle={store.layoutStyle}
        bio={store.bio}
      />
    </div>
  );
}
