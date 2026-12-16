"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Crown,
  Laptop,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

export interface LifecycleData {
  storeName: string;
  storeSlug: string;
  plan: "FREE" | "PRO";
  planTier: "personal" | "business" | "enterprise";
  planExpiresAt: string | null;
  hasProfileAndPayment: boolean;
  productCount: number;
  maxProducts: number | null;
  isPublished: boolean;
  cashierCount: number;
  teamCount: number;
  maxTeamMembers: number;
  deviceCount: number;
  orderCount: number;
  monthlyOrderCount: number;
  maxMonthlyOrders: number;
  shippedCount: number;
  completedRevenue: number;
  hotlineWaUrl: string;
}

export default function MerchantLifecycleWidget({
  data,
}: {
  data: LifecycleData;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const steps = [
    {
      id: 1,
      title: "Akun & Toko Terdaftar",
      desc: "Akses dashboard pemilik & slug toko aktif.",
      done: true,
      href: "/dashboard/settings",
      cta: "Cek Profil",
    },
    {
      id: 2,
      title: "Persiapan Akun, WA & Metode Bayar",
      desc: "Lengkapi profil, No. WA toko, QRIS, atau rekening transfer.",
      done: data.hasProfileAndPayment,
      href: "/dashboard/settings",
      cta: "Lengkapi",
    },
    {
      id: 3,
      title: "Tambahkan Produk Katalog",
      desc: "Input harga modal, harga jual, stok, dan barcode.",
      done: data.productCount > 0,
      href: "/dashboard/products",
      cta: "Tambah Produk",
    },
    {
      id: 4,
      title: "Tampilan Etalase & Mulai Berjualan",
      desc: "Pastikan etalase publik aktif dan siap dibagikan.",
      done: data.isPublished && data.productCount > 0,
      href: `/s/${data.storeSlug}`,
      cta: "Lihat Etalase",
      external: true,
    },
    {
      id: 5,
      title: "Karyawan Kasir & Perangkat POS",
      desc: "Buat PIN kasir & hubungkan HP/tablet kasir offline-first.",
      done: data.cashierCount > 0 || data.deviceCount > 0,
      href: "/dashboard/cashiers",
      cta: "Atur Kasir",
    },
    {
      id: 6,
      title: "Menerima & Mengelola Pesanan",
      desc: "Konfirmasi pesanan masuk dari etalase online / POS.",
      done: data.orderCount > 0,
      href: "/dashboard/orders",
      cta: "Lihat Pesanan",
    },
    {
      id: 7,
      title: "Pengiriman, Auto-AWB & Tracking",
      desc: "Request Pick-Up / input resi kurir agar pembeli melacak di /lacak.",
      done: data.shippedCount > 0,
      href: "/dashboard/orders",
      cta: "Kelola Kirim",
    },
    {
      id: 8,
      title: "Penerimaan Dana & Laporan Laba",
      desc: "Pantau arus kas masuk, pengeluaran, dan laba bersih otomatis.",
      done: data.completedRevenue > 0,
      href: "/dashboard/finance",
      cta: "Buka Keuangan",
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const pct = Math.round((doneCount / steps.length) * 100);

  const tierLabel =
    data.planTier === "enterprise"
      ? "ENTERPRISE"
      : data.planTier === "business"
      ? "BUSINESS"
      : "PERSONAL";

  const upgradeWaLink = `${data.hotlineWaUrl}${
    data.hotlineWaUrl.includes("?") ? "&" : "?"
  }text=${encodeURIComponent(
    `Halo tim hilsakarya.id, saya ingin konsultasi/upgrade paket (saat ini ${tierLabel}) untuk toko "${data.storeName}" (/s/${data.storeSlug}).`
  )}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Start -> End Interactive Lifecycle Checklist */}
      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#F07418]">
              <span>Alur Operasional Start &rarr; End</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#102850] mt-0.5">
              Panduan Praktis Langkah Jualan Toko Anda
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
          >
            <span>
              {doneCount}/{steps.length} ({pct}%)
            </span>
            {collapsed ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #102850 0%, #F07418 100%)",
            }}
          />
        </div>

        {!collapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {steps.map((step) => (
              <Link
                key={step.id}
                href={step.href}
                target={step.external ? "_blank" : undefined}
                className={`group p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
                  step.done
                    ? "bg-emerald-50/50 border-emerald-200/70 hover:border-emerald-300"
                    : "bg-slate-50/70 border-slate-200 hover:border-[#F07418] hover:bg-orange-50/30"
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 group-hover:text-[#F07418] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-slate-900 flex items-center justify-between gap-1">
                    <span className="truncate">
                      {step.id}. {step.title}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-[#F07418] shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                    {step.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Right: Subscription Plan & Quota Card */}
      <div className="lg:col-span-4 bg-gradient-to-br from-[#102850] to-[#1a3c74] text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Paket Berlangganan Anda
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                data.planTier !== "personal"
                  ? "bg-[#F07418] text-white"
                  : "bg-white/15 text-white"
              }`}
            >
              <Crown className="w-3 h-3" />
              {tierLabel}
            </span>
          </div>

          <div>
            <div className="text-2xl font-black tracking-tight">
              Paket {tierLabel.charAt(0) + tierLabel.slice(1).toLowerCase()}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {data.planExpiresAt
                ? `Aktif sampai ${new Date(
                    data.planExpiresAt
                  ).toLocaleDateString("id-ID")}`
                : data.planTier !== "personal"
                ? "Custom Domain, Reseller & Fitur Penuh Aktif"
                : "Kuota aktif · Upgrade kapan saja ke Business/Enterprise"}
            </div>
          </div>

          <div className="pt-2 border-t border-white/15 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Package className="w-3.5 h-3.5 text-orange-300" />
                Produk Katalog
              </span>
              <span className="font-extrabold">
                {data.productCount.toLocaleString("id-ID")} /{" "}
                {data.maxProducts === null
                  ? "Unlimited"
                  : data.maxProducts.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <ShoppingBag className="w-3.5 h-3.5 text-orange-300" />
                Order Bulan Ini
              </span>
              <span className="font-extrabold">
                {data.monthlyOrderCount.toLocaleString("id-ID")} /{" "}
                {data.maxMonthlyOrders.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Users className="w-3.5 h-3.5 text-orange-300" />
                Tim CS &amp; Kasir
              </span>
              <span className="font-extrabold">
                {data.teamCount} / {data.maxTeamMembers}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Laptop className="w-3.5 h-3.5 text-orange-300" />
                Perangkat POS Aktif
              </span>
              <span className="font-extrabold">{data.deviceCount} perangkat</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Link
            href="/harga"
            className="block w-full py-2.5 px-4 rounded-full bg-[#F07418] hover:opacity-95 text-white text-xs font-extrabold text-center shadow-sm transition-opacity"
          >
            {data.planTier === "enterprise"
              ? "Lihat Detail Paket Enterprise"
              : "Lihat & Upgrade Paket"}
          </Link>
          <a
            href={upgradeWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-2 px-4 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold text-center transition-colors"
          >
            Konsultasi WA Tim Support
          </a>
        </div>
      </div>
    </div>
  );
}

