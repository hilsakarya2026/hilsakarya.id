"use client";

import React, { useEffect, useState } from "react";
import bcrypt from "bcryptjs";
import {
  CheckCircle2,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  ShieldCheck,
  Store,
  UserCheck,
  Wallet,
} from "lucide-react";
import {
  cacheStoreCashiers,
  cacheStoreProducts,
  getPairedStoreConfig,
  offlineDb,
  savePairedStoreConfig,
  syncAllPosData,
  type ActivePosSession,
  type OfflineCashier,
  type OfflineDeviceConfig,
  type OfflineProduct,
  type OfflineShift,
} from "@/lib/offline-db";
import { formatRupiah } from "@/lib/format";

export interface PosGateContextValue {
  store: OfflineDeviceConfig | null;
  session: ActivePosSession | null;
  activeShift: OfflineShift | null;
  openCloseShiftModal: () => void;
}

export const PosGateContext = React.createContext<PosGateContextValue>({
  store: null,
  session: null,
  activeShift: null,
  openCloseShiftModal: () => undefined,
});

function formatNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
}

function parseFormattedNumber(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

interface PosLockGateProps {
  initialStore: {
    id: string;
    name: string;
    slug: string;
    whatsappNumber: string | null;
    qrisImageUrl: string | null;
    devicePairingCode: string | null;
  } | null;
  initialCashiers: OfflineCashier[];
  initialProducts?: Omit<OfflineProduct, "updatedAt">[];
  ownerUser?: {
    name: string;
    email: string;
    role: string;
  } | null;
  children: React.ReactNode;
}

export default function PosLockGate({
  initialStore,
  initialCashiers,
  initialProducts,
  ownerUser,
  children,
}: PosLockGateProps) {
  const [hydrated, setHydrated] = useState(false);
  const [store, setStore] = useState<OfflineDeviceConfig | null>(null);
  const [cashiers, setCashiers] = useState<OfflineCashier[]>(initialCashiers);
  const [session, setSession] = useState<ActivePosSession | null>(null);
  const [activeShift, setActiveShift] = useState<OfflineShift | null>(null);

  // Pairing form
  const [pairIdentifier, setPairIdentifier] = useState("");
  const [pairLoading, setPairLoading] = useState(false);
  const [pairError, setPairError] = useState<string | null>(null);

  // Cashier PIN Lock Screen
  const [selectedUsername, setSelectedUsername] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinChecking, setPinChecking] = useState(false);

  // Open Shift Modal
  const [openingCashText, setOpeningCashText] = useState("100.000");
  const [shiftSubmitting, setShiftSubmitting] = useState(false);

  // Close Shift / Logout Modal
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [actualCashText, setActualCashText] = useState("");
  const [closeNotes, setCloseNotes] = useState("");
  const [closingShift, setClosingShift] = useState(false);

  // Hydrate from server props or IndexedDB (offline-first)
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        let activeConfig: OfflineDeviceConfig | null = null;

        if (initialStore) {
          activeConfig = {
            key: "paired_store",
            storeId: initialStore.id,
            storeName: initialStore.name,
            storeSlug: initialStore.slug,
            whatsappNumber: initialStore.whatsappNumber,
            qrisImageUrl: initialStore.qrisImageUrl,
            pairingCode: initialStore.devicePairingCode,
            pairedAt: new Date().toISOString(),
          };
          await savePairedStoreConfig(activeConfig);
          if (initialCashiers.length > 0) {
            await cacheStoreCashiers(initialStore.id, initialCashiers);
          }
          if (initialProducts && initialProducts.length > 0) {
            await cacheStoreProducts(initialStore.id, initialProducts);
          }
        } else {
          activeConfig = await getPairedStoreConfig();
        }

        if (activeConfig && !cancelled) {
          setStore(activeConfig);

          const localCashiers = await offlineDb.cashiers
            .where("storeId")
            .equals(activeConfig.storeId)
            .filter((c) => c.isActive)
            .toArray();
          if (!cancelled) {
            setCashiers(
              localCashiers.length > 0 ? localCashiers : initialCashiers
            );
          }

          const savedSession = await offlineDb.activeSession.get("active_session");
          if (
            savedSession &&
            savedSession.storeId === activeConfig.storeId &&
            !cancelled
          ) {
            setSession(savedSession);
            if (savedSession.localShiftId) {
              const sh = await offlineDb.shifts.get(savedSession.localShiftId);
              if (sh && sh.status === "OPEN" && !cancelled) {
                setActiveShift(sh);
              }
            }
          }

          // Background refresh when online so new cashiers, PIN resets, and QRIS updates apply immediately
          if (typeof navigator !== "undefined" && navigator.onLine) {
            fetch("/api/pos/pair", { cache: "no-store" })
              .then((r) => (r.ok ? r.json() : null))
              .then(async (data) => {
                if (!data?.paired || !data.store || cancelled) return;
                const refreshedCfg: OfflineDeviceConfig = {
                  key: "paired_store",
                  storeId: data.store.id,
                  storeName: data.store.name,
                  storeSlug: data.store.slug,
                  whatsappNumber: data.store.whatsappNumber ?? null,
                  qrisImageUrl: data.store.qrisImageUrl ?? null,
                  pairingCode: data.store.devicePairingCode ?? null,
                  pairedAt: activeConfig!.pairedAt,
                };
                await savePairedStoreConfig(refreshedCfg);
                if (Array.isArray(data.cashiers)) {
                  await cacheStoreCashiers(data.store.id, data.cashiers);
                  if (!cancelled) setCashiers(data.cashiers);
                }
                if (Array.isArray(data.products)) {
                  await cacheStoreProducts(data.store.id, data.products);
                }
                if (!cancelled) setStore(refreshedCfg);
              })
              .catch(() => undefined);
          }
        }
      } catch {
        // IndexedDB fallback safe ignore
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [initialStore, initialCashiers, initialProducts]);

  async function handlePairDevice(e: React.FormEvent) {
    e.preventDefault();
    setPairError(null);
    setPairLoading(true);
    try {
      const res = await fetch("/api/pos/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: pairIdentifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPairError(data.error || "Gagal menghubungkan perangkat.");
        return;
      }

      const cfg: OfflineDeviceConfig = {
        key: "paired_store",
        storeId: data.store.id,
        storeName: data.store.name,
        storeSlug: data.store.slug,
        whatsappNumber: data.store.whatsappNumber ?? null,
        qrisImageUrl: data.store.qrisImageUrl ?? null,
        pairingCode: data.store.devicePairingCode ?? null,
        pairedAt: new Date().toISOString(),
      };
      await savePairedStoreConfig(cfg);
      await cacheStoreProducts(data.store.id, data.products ?? []);
      await cacheStoreCashiers(data.store.id, data.cashiers ?? []);

      setStore(cfg);
      setCashiers(data.cashiers ?? []);
    } catch {
      setPairError("Perangkat harus online saat aktivasi pertama kali.");
    } finally {
      setPairLoading(false);
    }
  }

  async function unlockAsCashier(cashier: OfflineCashier | null, isOwnerBypass = false) {
    if (!store) return;

    const now = new Date().toISOString();
    let attendanceLocalId: string | null = null;

    if (cashier) {
      attendanceLocalId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `att-${crypto.randomUUID()}`
          : `att-${Date.now()}`;
      await offlineDb.attendances.put({
        localId: attendanceLocalId,
        storeId: store.storeId,
        cashierId: cashier.id,
        cashierName: cashier.name,
        clockInAt: now,
        clockOutAt: null,
        deviceInfo:
          typeof navigator !== "undefined"
            ? navigator.userAgent.slice(0, 120)
            : "POS Web",
        syncStatus: "PENDING",
      });
    }

    // Check if there's an existing OPEN shift in IndexedDB
    const existingOpenShift = await offlineDb.shifts
      .where("storeId")
      .equals(store.storeId)
      .filter((s) => s.status === "OPEN")
      .first();

    const nextSession: ActivePosSession = {
      key: "active_session",
      storeId: store.storeId,
      cashierId: cashier?.id ?? null,
      cashierName:
        cashier?.name ??
        (isOwnerBypass && ownerUser ? ownerUser.name || "Pemilik Toko" : "Kasir"),
      cashierUsername: cashier?.username ?? (isOwnerBypass ? "owner" : "kasir"),
      attendanceLocalId,
      localShiftId: existingOpenShift?.localShiftId ?? null,
      unlockedAt: now,
    };

    await offlineDb.activeSession.put(nextSession);
    setSession(nextSession);
    setActiveShift(existingOpenShift ?? null);
    setPinInput("");
    setPinError(null);

    if (typeof navigator !== "undefined" && navigator.onLine) {
      void syncAllPosData(store.storeId);
    }
  }

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPinError(null);

    const targetUsername = selectedUsername.trim().toLowerCase();
    if (!targetUsername) {
      setPinError("Pilih karyawan atau masukkan username kasir.");
      return;
    }
    if (!pinInput || pinInput.length < 4) {
      setPinError("Masukkan PIN kasir (4–6 digit).");
      return;
    }

    const found = cashiers.find(
      (c) => c.username.toLowerCase() === targetUsername && c.isActive
    );
    if (!found) {
      setPinError("Username kasir tidak ditemukan atau tidak aktif.");
      return;
    }

    setPinChecking(true);
    try {
      const ok = bcrypt.compareSync(pinInput, found.pinHash);
      if (!ok) {
        setPinError("PIN kasir salah. Silakan coba lagi.");
        setPinInput("");
        return;
      }
      await unlockAsCashier(found);
    } finally {
      setPinChecking(false);
    }
  }

  async function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    if (!store || !session) return;
    setShiftSubmitting(true);

    try {
      const openingCash = parseFormattedNumber(openingCashText);
      const localShiftId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `shf-${crypto.randomUUID()}`
          : `shf-${Date.now()}`;

      const newShift: OfflineShift = {
        localShiftId,
        storeId: store.storeId,
        staffCashierId: session.cashierId,
        cashierName: session.cashierName,
        openingCash,
        closingCash: null,
        expectedCash: openingCash,
        difference: null,
        cashSales: 0,
        nonCashSales: 0,
        notes: null,
        status: "OPEN",
        openedAt: new Date().toISOString(),
        closedAt: null,
        syncStatus: "PENDING",
      };

      await offlineDb.shifts.put(newShift);
      const updatedSession = { ...session, localShiftId };
      await offlineDb.activeSession.put(updatedSession);

      setActiveShift(newShift);
      setSession(updatedSession);

      if (typeof navigator !== "undefined" && navigator.onLine) {
        void syncAllPosData(store.storeId);
      }
    } finally {
      setShiftSubmitting(false);
    }
  }

  async function handleOpenCloseShiftModal() {
    if (activeShift) {
      const fresh = await offlineDb.shifts.get(activeShift.localShiftId);
      if (fresh) {
        setActiveShift(fresh);
      }
    }
    setCloseModalOpen(true);
  }

  async function handleUnpairDevice() {
    if (
      !confirm(
        "Putuskan perangkat ini dari toko saat ini? Pastikan semua transaksi offline sudah tersinkron."
      )
    ) {
      return;
    }
    try {
      await fetch("/api/pos/pair", { method: "DELETE" }).catch(() => undefined);
      await offlineDb.deviceConfig.delete("paired_store");
      await offlineDb.activeSession.delete("active_session");
      setStore(null);
      setSession(null);
      setActiveShift(null);
      setCashiers([]);
    } catch {
      // ignore
    }
  }

  async function handleCloseShiftAndLogout(e: React.FormEvent) {
    e.preventDefault();
    if (!store || !session) return;
    setClosingShift(true);

    try {
      const now = new Date().toISOString();

      if (activeShift) {
        const latestShift =
          (await offlineDb.shifts.get(activeShift.localShiftId)) ?? activeShift;
        const expectedCash = latestShift.openingCash + latestShift.cashSales;
        const actualCash = parseFormattedNumber(actualCashText);
        const difference = actualCash - expectedCash;

        await offlineDb.shifts.update(latestShift.localShiftId, {
          closingCash: actualCash,
          expectedCash,
          difference,
          notes: closeNotes.trim() || null,
          status: "CLOSED",
          closedAt: now,
          syncStatus: "PENDING",
        });
      }

      if (session.attendanceLocalId) {
        await offlineDb.attendances.update(session.attendanceLocalId, {
          clockOutAt: now,
          syncStatus: "PENDING",
        });
      }

      await offlineDb.activeSession.delete("active_session");

      if (typeof navigator !== "undefined" && navigator.onLine) {
        await syncAllPosData(store.storeId);
      }

      setCloseModalOpen(false);
      setActualCashText("");
      setCloseNotes("");
      setActiveShift(null);
      setSession(null);
    } finally {
      setClosingShift(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm font-bold text-slate-500 animate-pulse">
          Menyiapkan Workspace Kasir POS...
        </div>
      </div>
    );
  }

  // TAHAP 1: Aktivasi Perangkat (Pairing 1x)
  if (!store) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-7 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#102850] text-white flex items-center justify-center mx-auto shadow-md">
              <Link2 className="w-7 h-7 text-[#F07418]" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Aktivasi Perangkat Kasir POS
            </h1>
            <p className="text-xs text-slate-600">
              Hubungkan perangkat ini ke toko Anda satu kali saja (saat online). Setelah terhubung, kasir bisa transaksi meski tanpa internet.
            </p>
          </div>

          {pairError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
              {pairError}
            </div>
          )}

          <form onSubmit={handlePairDevice} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kode Pairing Perangkat Toko
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={pairIdentifier}
                  onChange={(e) => setPairIdentifier(e.target.value)}
                  placeholder="Contoh: HK-7NQMA7"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-sm font-mono font-semibold uppercase focus:outline-none focus:border-[#F07418]"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Kode Pairing rahasia dapat dilihat pemilik di Dashboard → <strong>Pengaturan &rarr; Perangkat</strong> atau <strong>Karyawan Kasir &amp; PIN</strong>.
              </p>
            </div>

            <button
              type="submit"
              disabled={pairLoading}
              className="w-full py-3.5 rounded-full bg-[#F07418] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {pairLoading ? "Menghubungkan Perangkat..." : "Hubungkan Perangkat ke Toko"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // TAHAP 2: Lock Screen Kasir Harian (Bisa Online & Offline)
  if (!session) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-7 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#F07418] text-[11px] font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{store.storeName}</span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Lock Screen Kasir POS
            </h1>
            <p className="text-xs text-slate-600">
              Pilih karyawan &amp; masukkan PIN untuk mencatat <strong>Absensi Masuk</strong> dan membuka layar kasir.
            </p>
          </div>

          {pinError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
              {pinError}
            </div>
          )}

          {cashiers.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Pilih Karyawan Kasir
              </div>
              <div className="grid grid-cols-2 gap-2">
                {cashiers.map((c) => {
                  const selected = selectedUsername === c.username;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedUsername(c.username);
                        setPinError(null);
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[#F07418] bg-orange-50/70 ring-2 ring-orange-500/20"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900 truncate">
                        {c.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">
                        @{c.username}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handlePinSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Username Kasir
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={selectedUsername}
                  onChange={(e) => setSelectedUsername(e.target.value.toLowerCase())}
                  placeholder="contoh: kasir1"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#F07418]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                PIN Kasir (4–6 Digit)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  minLength={4}
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) =>
                    setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-base font-mono tracking-[0.4em] focus:outline-none focus:border-[#F07418]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={pinChecking}
              className="w-full py-3 rounded-full bg-[#102850] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#F07418]" />
              <span>{pinChecking ? "Memverifikasi PIN..." : "Masuk & Catat Absensi"}</span>
            </button>
          </form>

          {ownerUser && (ownerUser.role === "MERCHANT" || ownerUser.role === "ADMIN") && (
            <div className="pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => void unlockAsCashier(null, true)}
                className="text-xs font-bold text-[#F07418] hover:underline cursor-pointer"
              >
                Masuk langsung sebagai Pemilik ({ownerUser.name || ownerUser.email}) &rarr;
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => void handleUnpairDevice()}
              className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
            >
              Ganti Toko / Putus Perangkat POS ini
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TAHAP 3: Modal Input Modal Awal Laci Kas (jika belum ada shift OPEN)
  if (!activeShift) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-7 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Wallet className="w-6 h-6" />
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Absensi masuk tercatat untuk {session.cashierName}</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Buka Shift &amp; Modal Awal Laci
            </h2>
            <p className="text-xs text-slate-600">
              Masukkan jumlah uang tunai awal di laci kasir sebelum memulai transaksi.
            </p>
          </div>

          <form onSubmit={handleOpenShift} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Modal Awal Laci Kas (Rp)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-500">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={openingCashText}
                  onChange={(e) =>
                    setOpeningCashText(formatNumberInput(e.target.value))
                  }
                  placeholder="100.000"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-lg font-extrabold text-slate-900 focus:outline-none focus:border-[#F07418]"
                />
              </div>
              <div className="grid grid-cols-4 gap-2 mt-2.5">
                {[0, 100000, 200000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() =>
                      setOpeningCashText(
                        amt === 0 ? "0" : amt.toLocaleString("id-ID")
                      )
                    }
                    className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                  >
                    {amt === 0 ? "Rp 0" : `${amt / 1000}rb`}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={shiftSubmitting}
              className="w-full py-3.5 rounded-full bg-[#F07418] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {shiftSubmitting ? "Membuka Shift..." : "Mulai Shift & Buka Kasir"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const expectedCashNow = activeShift.openingCash + activeShift.cashSales;
  const actualCashVal = parseFormattedNumber(actualCashText);
  const diffPreview = actualCashText ? actualCashVal - expectedCashNow : null;

  return (
    <PosGateContext.Provider
      value={{
        store,
        session,
        activeShift,
        openCloseShiftModal: () => void handleOpenCloseShiftModal(),
      }}
    >
      {/* Active Cashier Bar */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-6 py-2 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Kasir: {session.cashierName}
            </span>
            <span className="hidden sm:inline text-slate-500">
              Modal Laci: <strong className="text-slate-800">{formatRupiah(activeShift.openingCash)}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleOpenCloseShiftModal()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 font-extrabold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Tutup Shift / Logout Kasir</span>
          </button>
        </div>
      </div>

      {children}

      {/* Modal Tutup Shift & Absensi Pulang */}
      {closeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Tutup Shift &amp; Absensi Pulang
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Hitung uang tunai fisik di laci untuk mencatat selisih kas dan jam pulang <strong>{session.cashierName}</strong>.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Modal Awal Laci</span>
                <span className="font-bold text-slate-900">
                  {formatRupiah(activeShift.openingCash)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Penjualan Tunai Shift Ini</span>
                <span className="font-bold text-slate-900">
                  {formatRupiah(activeShift.cashSales)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm">
                <span className="font-extrabold text-[#102850]">
                  Ekspektasi Uang Tunai
                </span>
                <span className="font-extrabold text-[#102850]">
                  {formatRupiah(expectedCashNow)}
                </span>
              </div>
            </div>

            <form onSubmit={handleCloseShiftAndLogout} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Uang Fisik Aktual di Laci (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={actualCashText}
                    onChange={(e) =>
                      setActualCashText(formatNumberInput(e.target.value))
                    }
                    placeholder={expectedCashNow.toLocaleString("id-ID")}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-base font-extrabold focus:outline-none focus:border-[#F07418]"
                  />
                </div>
                {diffPreview !== null && (
                  <p
                    className={`mt-1.5 text-xs font-extrabold ${
                      diffPreview === 0
                        ? "text-emerald-600"
                        : diffPreview > 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    Selisih Kas:{" "}
                    {diffPreview === 0
                      ? "Pas (Rp 0)"
                      : diffPreview > 0
                      ? `+${formatRupiah(diffPreview)} (Lebih)`
                      : `-${formatRupiah(Math.abs(diffPreview))} (Kurang)`}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Shift (Opsional)
                </label>
                <input
                  type="text"
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Contoh: Setor ke brankas pemilik"
                  className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCloseModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={closingShift}
                  className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-xs font-extrabold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {closingShift ? "Menyimpan..." : "Tutup Shift & Kunci Kasir"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PosGateContext.Provider>
  );
}

