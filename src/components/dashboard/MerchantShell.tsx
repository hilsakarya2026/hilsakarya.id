"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BadgeCheck,
  BarChart3,
  Bell,
  Clock,
  Contact,
  Copy,
  ExternalLink,
  FlaskConical,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Palette,
  Plug,
  Plus,
  ScanBarcode,
  Share2,
  ShoppingBag,
  Tag,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface MerchantShellProps {
  platformName: string;
  userEmail: string;
  storeName: string;
  storeSlug: string;
  themeColor: string;
  isVerified: boolean;
  workspaceMode: "STOREFRONT" | "POS" | "HYBRID";
  planTier?: "personal" | "business" | "enterprise";
  pendingOrderCount?: number;
  children: React.ReactNode;
}

const navGroups = [
  {
    title: "Utama",
    items: [
      { href: "/dashboard", label: "Ringkasan Toko", icon: LayoutDashboard },
      { href: "/dashboard/analytics", label: "Analitik & Laporan", icon: BarChart3 },
    ],
  },
  {
    title: "Toko Online & Funnel",
    items: [
      { href: "/dashboard/products", label: "Produk & Varian", icon: Package },
      {
        href: "/dashboard/orders",
        label: "Pesanan & Pengiriman",
        icon: ShoppingBag,
        showPendingBadge: true,
      },
      { href: "/dashboard/coupons", label: "Kupon & Promo", icon: Tag },
      { href: "/dashboard/ab-testing", label: "A/B Testing Form", icon: FlaskConical },
      { href: "/dashboard/automations", label: "Automasi WA & Email", icon: MessageSquare },
    ],
  },
  {
    title: "CRM, Tim & Kasir POS",
    items: [
      { href: "/dashboard/customers", label: "CRM Pelanggan", icon: Contact },
      { href: "/dashboard/resellers", label: "Reseller & Afiliasi", icon: Share2 },
      { href: "/dashboard/cs", label: "Tim CS & Rotator", icon: Headphones },
      { href: "/dashboard/cashiers", label: "Karyawan Kasir & PIN", icon: Users },
      { href: "/dashboard/attendance", label: "Absensi & Shift", icon: Clock },
    ],
  },
  {
    title: "Keuangan & Sistem",
    items: [
      { href: "/dashboard/finance", label: "Keuangan & Pencairan", icon: Wallet },
      { href: "/dashboard/integrations", label: "Integrasi & Pixel", icon: Plug },
      { href: "/dashboard/settings", label: "Profil, Perangkat & Toko", icon: Palette },
    ],
  },
] as const;

function resolveActiveTitle(pathname: string): string {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (item.href === "/dashboard" && pathname === "/dashboard") {
        return item.label;
      }
      if (item.href !== "/dashboard" && pathname.startsWith(item.href)) {
        return item.label;
      }
    }
  }
  return "Dashboard Merchant";
}

export default function MerchantShell({
  platformName,
  userEmail,
  storeName,
  storeSlug,
  themeColor,
  isVerified,
  workspaceMode,
  planTier = "personal",
  pendingOrderCount = 0,
  children,
}: MerchantShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const activeTitle = resolveActiveTitle(pathname);

  function copyStoreLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(`${window.location.origin}/s/${storeSlug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B1C3A]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200/90 flex flex-col shadow-sm transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Bar */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-extrabold text-base text-[#102850]"
          >
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center p-1 shrink-0">
              <img
                src="/logo-mark.png"
                alt={platformName}
                className="w-full h-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <div className="truncate leading-tight">{platformName}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#F07418]">
                Merchant Hub
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Store Identity Card */}
        <div className="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-orange-50/30 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-extrabold text-[#102850] truncate">
                {storeName}
              </span>
              {isVerified && (
                <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
              )}
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                planTier === "enterprise"
                  ? "bg-amber-100 text-amber-800"
                  : planTier === "business"
                  ? "bg-orange-100 text-[#F07418]"
                  : "bg-[#102850]/10 text-[#102850]"
              }`}
            >
              {planTier}
            </span>
          </div>
          <div className="text-[11px] font-medium text-slate-500 truncate mt-1">
            {userEmail} · <span className="font-bold text-[#102850]">{workspaceMode}</span>
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                const showBadge =
                  "showPendingBadge" in item &&
                  item.showPendingBadge &&
                  pendingOrderCount > 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                      active
                        ? "text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100/90 hover:text-[#102850]"
                    }`}
                    style={
                      active
                        ? { backgroundColor: themeColor || "#102850" }
                        : undefined
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {showBadge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                          active
                            ? "bg-white/25 text-white"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {pendingOrderCount > 99 ? "99+" : pendingOrderCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3.5 border-t border-slate-100 space-y-1.5 shrink-0 bg-slate-50/50">
          <button
            type="button"
            onClick={copyStoreLink}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:border-[#F07418] text-[#102850] transition-colors cursor-pointer"
          >
            <span>{copied ? "Link Toko Disalin!" : "Salin Link Toko"}</span>
            <Copy className="w-3.5 h-3.5 text-[#F07418]" />
          </button>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#102850] truncate leading-tight">
                {activeTitle}
              </div>
              <div className="text-[11px] font-medium text-slate-400 truncate hidden sm:block">
                {storeName} · <span className="font-mono">/s/{storeSlug}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/dashboard/products"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#F07418] text-white hover:opacity-95 shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Produk</span>
            </Link>

            <Link
              href="/dashboard/orders"
              className="relative p-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
              title="Pesanan Menunggu Pembayaran"
            >
              <Bell className="w-4 h-4" />
              {pendingOrderCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {pendingOrderCount > 99 ? "99+" : pendingOrderCount}
                </span>
              )}
            </Link>

            <Link
              href="/pos"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#102850] text-white hover:bg-[#1a3a70] shadow-xs transition"
            >
              <ScanBarcode className="w-3.5 h-3.5 text-[#F07418]" />
              <span className="hidden md:inline">Kasir POS</span>
            </Link>

            <Link
              href={`/s/${storeSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
            >
              <span className="hidden sm:inline">Etalase</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F07418]" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
