"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BadgeCheck,
  Bell,
  Clock,
  Copy,
  ExternalLink,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Plug,
  Plus,
  ScanBarcode,
  ShoppingBag,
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
  pendingOrderCount?: number;
  children: React.ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Ringkasan Toko", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "Produk & Katalog", icon: Package },
  { href: "/dashboard/orders", label: "Pesanan & Pengiriman", icon: ShoppingBag },
  { href: "/dashboard/cs", label: "Tim CS & Rotator", icon: Headphones },
  { href: "/dashboard/cashiers", label: "Karyawan Kasir & PIN", icon: Users },
  { href: "/dashboard/attendance", label: "Absensi & Shift", icon: Clock },
  { href: "/dashboard/finance", label: "Keuangan & Pencairan", icon: Wallet },
  { href: "/dashboard/integrations", label: "Integrasi & Pixel", icon: Plug },
  { href: "/dashboard/settings", label: "Profil, Perangkat & Toko", icon: Palette },
];

export default function MerchantShell({
  platformName,
  userEmail,
  storeName,
  storeSlug,
  themeColor,
  isVerified,
  workspaceMode,
  pendingOrderCount = 0,
  children,
}: MerchantShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  function copyStoreLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(`${window.location.origin}/s/${storeSlug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 bg-white border-r border-slate-200 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-extrabold text-base text-[#102850]"
          >
            <img
              src="/logo-mark.png"
              alt={platformName}
              className="w-8 h-8 object-contain shrink-0"
            />
            <span className="truncate">{platformName}</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold text-slate-900 truncate">
              {storeName}
            </span>
            {isVerified && (
              <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
            )}
          </div>
          <div className="text-[11px] font-medium text-slate-600 truncate mt-0.5">
            {userEmail} · <span className="font-bold text-[#102850]">{workspaceMode}</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
                  active
                    ? "text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                style={active ? { backgroundColor: themeColor } : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-1.5 shrink-0">
          <button
            type="button"
            onClick={copyStoreLink}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <span>{copied ? "Link Toko Disalin!" : "Salin Link Toko"}</span>
            <Copy className="w-3.5 h-3.5" />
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
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="text-sm font-bold text-slate-700 hidden lg:block">
            Dashboard Merchant · <span className="text-slate-400">/s/{storeSlug}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href="/dashboard/products"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#F07418] text-white hover:opacity-95 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Produk</span>
            </Link>

            <Link
              href="/dashboard/orders"
              className="relative p-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#102850] text-white hover:opacity-95 shadow-xs"
            >
              <ScanBarcode className="w-3.5 h-3.5 text-[#F07418]" />
              <span className="hidden md:inline">Kasir POS</span>
            </Link>

            <Link
              href={`/s/${storeSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <span className="hidden sm:inline">Etalase</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

