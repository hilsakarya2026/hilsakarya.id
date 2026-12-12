"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Barcode,
  ClipboardCheck,
  KeyRound,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShoppingCart,
  Wallet,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  getPairedStoreConfig,
  getTotalPendingSyncCount,
  syncAllPosData,
} from "@/lib/offline-db";

interface PosShellProps {
  storeId: string;
  storeName: string;
  userRole: string;
  children: React.ReactNode;
}

const navItems = [
  { href: "/pos", label: "Kasir", icon: ShoppingCart },
  { href: "/pos/barcodes", label: "Label Barcode", icon: Barcode },
  { href: "/pos/opname", label: "Stok Opname", icon: ClipboardCheck },
  { href: "/pos/shifts", label: "Shift & Kas", icon: Wallet },
  { href: "/pos/account", label: "Akun & Sandi", icon: KeyRound },
];

export default function PosShell({
  storeId,
  storeName,
  userRole,
  children,
}: PosShellProps) {
  const pathname = usePathname();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const isOnline = useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb);
      window.addEventListener("offline", cb);
      return () => {
        window.removeEventListener("online", cb);
        window.removeEventListener("offline", cb);
      };
    },
    () => navigator.onLine,
    () => true
  );

  async function resolveStoreId(): Promise<string> {
    if (storeId) return storeId;
    const cfg = await getPairedStoreConfig();
    return cfg?.storeId ?? "";
  }

  async function refreshPendingCount() {
    try {
      const sid = await resolveStoreId();
      if (!sid) return;
      const count = await getTotalPendingSyncCount(sid);
      setPendingCount(count);
    } catch {
      // ignore IndexedDB errors in restricted contexts
    }
  }

  async function handleSyncNow() {
    if (!navigator.onLine || syncing) return;
    setSyncing(true);
    try {
      const sid = await resolveStoreId();
      if (sid) {
        await syncAllPosData(sid);
        await refreshPendingCount();
      }
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const sid = await resolveStoreId();
        if (!sid) return;
        const count = await getTotalPendingSyncCount(sid);
        if (!cancelled) setPendingCount(count);
      } catch {
        // ignore IndexedDB errors in restricted contexts
      }
    };
    void poll();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void poll();
      }
    }, 15000);
    const onOnline = () => {
      void handleSyncNow();
    };
    window.addEventListener("online", onOnline);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("online", onOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top POS Bar */}
      <header className="sticky top-0 z-40 bg-[#102850] text-white shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo-mark-dark.png"
              alt="hilsakarya.id POS"
              className="w-9 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">{storeName}</div>
              <div className="text-[11px] font-semibold text-orange-300">
                Workspace Kasir POS
              </div>
            </div>
          </div>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/10 p-1 rounded-full">
            {navItems
              .filter((item) => !(userRole === "CASHIER" && item.href === "/pos/account"))
              .map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/pos"
                  ? pathname === "/pos"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#F07418] text-white shadow-xs"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Status & Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold ${
                isOnline
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                  : "bg-amber-500/25 text-amber-200 border border-amber-400/40"
              }`}
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isOnline
                  ? pendingCount > 0
                    ? `Online • ${pendingCount} Antrean Sync`
                    : "Online • Terhubung"
                  : pendingCount > 0
                  ? `Offline • ${pendingCount} Antrean Sync`
                  : "Offline • Mode Lokal"}
              </span>
            </span>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={!isOnline || syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold shadow-xs cursor-pointer disabled:opacity-50"
                title="Sinkronkan transaksi offline ke server"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`}
                />
                <span>{pendingCount} Antre</span>
              </button>
            )}

            {userRole !== "STAFF" && userRole !== "CASHIER" && (
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="p-2 rounded-full bg-white/10 hover:bg-red-600/80 text-white cursor-pointer"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden flex items-center justify-around border-t border-white/10 px-2 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/pos"
                ? pathname === "/pos"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-bold ${
                  active ? "text-[#F07418]" : "text-white/80"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5">
        {children}
      </main>
    </div>
  );
}

