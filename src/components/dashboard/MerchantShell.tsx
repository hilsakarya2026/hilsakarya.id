"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BadgeCheck,
  Clock,
  Copy,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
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
  children: React.ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Ringkasan Toko", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "Produk & Katalog", icon: Package },
  { href: "/dashboard/orders", label: "Pesanan Masuk", icon: ShoppingBag },
  { href: "/dashboard/cashiers", label: "Karyawan Kasir & PIN", icon: Users },
  { href: "/dashboard/attendance", label: "Absensi & Shift", icon: Clock },
  { href: "/dashboard/finance", label: "Keuangan & Arus Kas", icon: Wallet },
  { href: "/dashboard/settings", label: "Tampilan, Bayar & Domain", icon: Palette },
];

export default function MerchantShell({
  platformName,
  userEmail,
  storeName,
  storeSlug,
  themeColor,
  isVerified,
  workspaceMode,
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

        <nav className="flex-1 px-3 py-4 space-y-1">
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? "text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                style={active ? { backgroundColor: themeColor } : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={copyStoreLink}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <span>{copied ? "Link Toko Disalin!" : "Salin Link Toko"}</span>
            <Copy className="w-3.5 h-3.5" />
          </button>

          <Link
            href="/pos"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-[#102850] text-white hover:opacity-95 shadow-xs"
          >
            <span>Buka Kasir POS</span>
            <ScanBarcode className="w-3.5 h-3.5 text-[#F07418]" />
          </Link>

          <Link
            href={`/s/${storeSlug}`}
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs"
            style={{ backgroundColor: themeColor }}
          >
            <span>Lihat Toko Saya</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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

          <Link
            href="/pos"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-[#102850] text-white hover:opacity-95 shadow-xs"
          >
            <span>Buka Kasir POS</span>
            <ScanBarcode className="w-3.5 h-3.5 text-[#F07418]" />
          </Link>

          <Link
            href={`/s/${storeSlug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <span>Buka Etalase</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

