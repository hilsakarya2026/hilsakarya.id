"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Paintbrush,
  ShoppingBag,
  Store,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface MasterAdminShellProps {
  platformName: string;
  adminEmail: string;
  pendingPayoutCount?: number;
  children: React.ReactNode;
}

const navItems = [
  { href: "/master-admin", label: "Overview Platform", icon: LayoutDashboard },
  { href: "/master-admin/stores", label: "Manajemen Toko & Paket", icon: Store },
  { href: "/master-admin/orders", label: "Monitor Pesanan", icon: ShoppingBag },
  { href: "/master-admin/payouts", label: "Pencairan Dana", icon: Wallet, showPayoutBadge: true },
  { href: "/master-admin/users", label: "Daftar Pengguna", icon: Users },
  { href: "/master-admin/landing-cms", label: "Landing Page CMS", icon: Paintbrush },
  { href: "/master-admin/account", label: "Pengaturan Akun", icon: KeyRound },
] as const;

export default function MasterAdminShell({
  platformName,
  adminEmail,
  pendingPayoutCount = 0,
  children,
}: MasterAdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B1C3A]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — HilsaKarya Navy & Orange */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-[#102850] via-[#0D2144] to-[#091833] text-slate-200 flex flex-col shadow-xl transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-18 px-5 flex items-center justify-between border-b border-white/10">
          <Link
            href="/master-admin"
            className="flex items-center gap-3 text-white font-extrabold text-base tracking-tight"
          >
            <span className="w-10 h-10 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center p-1.5 shadow-inner shrink-0">
              <img
                src="/logo-mark-dark.png"
                alt={platformName}
                className="w-full h-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <div className="truncate leading-tight">{platformName}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#F07418]">
                Admin Panel
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3.5 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
              Administrator
            </span>
          </div>
          <div className="text-xs font-medium text-white/70 truncate mt-1">
            {adminEmail}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/master-admin"
                ? pathname === "/master-admin"
                : pathname.startsWith(item.href);
            const showBadge =
              "showPayoutBadge" in item &&
              item.showPayoutBadge &&
              pendingPayoutCount > 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? "bg-[#F07418] text-white shadow-md shadow-orange-950/30"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showBadge && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                      active
                        ? "bg-white/25 text-white"
                        : "bg-[#F07418] text-white"
                    }`}
                  >
                    {pendingPayoutCount > 99 ? "99+" : pendingPayoutCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-white/85 bg-white/5 hover:bg-white/10 transition-colors"
          >
            <span>Lihat Landing Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#F07418]" />
          </Link>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-orange-300 hover:bg-orange-500/15 hover:text-orange-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <img
                src="/logo-mark.png"
                alt=""
                aria-hidden="true"
                className="w-7 h-7 object-contain lg:hidden"
              />
              <div>
                <h2 className="text-sm font-extrabold text-[#102850] leading-tight">
                  Panel Kontrol Platform {platformName}
                </h2>
                <p className="text-[11px] font-medium text-slate-500 hidden sm:block">
                  Kelola CMS, pengguna, merchant, paket PRO, dan keamanan akun
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/master-admin/account"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#F07418]" />
              <span>Akun &amp; Sandi</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#102850] hover:bg-[#1a3a70] text-white text-xs font-extrabold shadow-xs transition"
            >
              <span>Buka Halaman Utama</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F07418]" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
