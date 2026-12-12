import Dexie, { type Table } from "dexie";

export interface OfflineProduct {
  id: string;
  storeId: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  rackLocation: string | null;
  price: number;
  costPrice: number;
  stock: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
  updatedAt: number;
}

export interface OfflineCashier {
  id: string;
  storeId: string;
  name: string;
  username: string;
  pinHash: string;
  isActive: boolean;
  permissions?: {
    canStockOpname?: boolean;
    canPrintBarcode?: boolean;
    canManageShifts?: boolean;
  } | null;
}

export interface OfflineDeviceConfig {
  key: string; // "paired_store"
  storeId: string;
  storeName: string;
  storeSlug: string;
  whatsappNumber: string | null;
  qrisImageUrl: string | null;
  pairingCode: string | null;
  pairedAt: string;
}

export interface OfflineAttendance {
  localId: string;
  storeId: string;
  cashierId: string;
  cashierName: string;
  clockInAt: string;
  clockOutAt: string | null;
  deviceInfo: string;
  syncStatus: "PENDING" | "SYNCED";
}

export interface OfflineShift {
  localShiftId: string;
  serverShiftId?: string | null;
  storeId: string;
  staffCashierId: string | null;
  cashierName: string;
  openingCash: number;
  closingCash: number | null;
  expectedCash: number | null;
  difference: number | null;
  cashSales: number;
  nonCashSales: number;
  notes: string | null;
  status: "OPEN" | "CLOSED";
  openedAt: string;
  closedAt: string | null;
  syncStatus: "PENDING" | "SYNCED";
}

export interface ActivePosSession {
  key: string; // "active_session"
  storeId: string;
  cashierId: string | null;
  cashierName: string;
  cashierUsername: string;
  attendanceLocalId: string | null;
  localShiftId: string | null;
  unlockedAt: string;
}

export interface OfflineOrderItemInput {
  productId: string;
  name: string;
  quantity: number;
  priceAtPurchase: number;
}

export interface QueuedPosOrder {
  offlineId: string;
  orderCode: string;
  storeId: string;
  items: OfflineOrderItemInput[];
  totalAmount: number;
  paymentMethod: "CASH" | "QRIS" | "TRANSFER";
  cashReceived: number | null;
  changeAmount: number | null;
  customerName: string;
  customerPhone: string | null;
  notes: string | null;
  shiftId: string | null;
  localShiftId?: string | null;
  cashierId?: string | null;
  createdAt: string;
  status: "PENDING" | "SYNCING" | "FAILED";
  error?: string;
}

export interface LocalReceipt {
  offlineId: string;
  orderCode: string;
  storeId: string;
  storeName: string;
  cashierName?: string;
  items: OfflineOrderItemInput[];
  totalAmount: number;
  paymentMethod: "CASH" | "QRIS" | "TRANSFER";
  cashReceived: number | null;
  changeAmount: number | null;
  customerName: string;
  createdAt: string;
  synced: boolean;
}

class HilsaKaryaPOSDatabase extends Dexie {
  products!: Table<OfflineProduct, string>;
  syncQueue!: Table<QueuedPosOrder, string>;
  receipts!: Table<LocalReceipt, string>;
  cashiers!: Table<OfflineCashier, string>;
  deviceConfig!: Table<OfflineDeviceConfig, string>;
  attendances!: Table<OfflineAttendance, string>;
  shifts!: Table<OfflineShift, string>;
  activeSession!: Table<ActivePosSession, string>;

  constructor() {
    super("HilsaKaryaPOSDB");
    this.version(1).stores({
      products: "id, storeId, barcode, sku, category",
      syncQueue: "offlineId, storeId, status, createdAt",
      receipts: "offlineId, storeId, createdAt, synced",
    });
    this.version(2).stores({
      products: "id, storeId, barcode, sku, category",
      syncQueue: "offlineId, storeId, status, createdAt",
      receipts: "offlineId, storeId, createdAt, synced",
      cashiers: "id, storeId, username, isActive",
      deviceConfig: "key",
      attendances: "localId, storeId, cashierId, syncStatus, clockInAt",
      shifts: "localShiftId, storeId, status, syncStatus, openedAt",
      activeSession: "key",
    });
  }
}

export const offlineDb = new HilsaKaryaPOSDatabase();

export async function cacheStoreProducts(
  storeId: string,
  products: Omit<OfflineProduct, "updatedAt">[]
) {
  const now = Date.now();
  await offlineDb.transaction("rw", offlineDb.products, async () => {
    await offlineDb.products.where("storeId").equals(storeId).delete();
    if (products.length > 0) {
      await offlineDb.products.bulkPut(
        products.map((p) => ({ ...p, updatedAt: now }))
      );
    }
  });
}

export async function cacheStoreCashiers(
  storeId: string,
  cashiers: OfflineCashier[]
) {
  await offlineDb.transaction("rw", offlineDb.cashiers, async () => {
    await offlineDb.cashiers.where("storeId").equals(storeId).delete();
    if (cashiers.length > 0) {
      await offlineDb.cashiers.bulkPut(cashiers);
    }
  });
}

export async function savePairedStoreConfig(config: OfflineDeviceConfig) {
  await offlineDb.deviceConfig.put(config);
}

export async function getPairedStoreConfig(): Promise<OfflineDeviceConfig | null> {
  return (await offlineDb.deviceConfig.get("paired_store")) ?? null;
}

export async function queueOfflineOrder(
  order: Omit<QueuedPosOrder, "status">,
  storeName: string,
  cashierName?: string
) {
  const queued: QueuedPosOrder = { ...order, status: "PENDING" };
  await offlineDb.transaction(
    "rw",
    [offlineDb.syncQueue, offlineDb.products, offlineDb.receipts, offlineDb.shifts],
    async () => {
      await offlineDb.syncQueue.put(queued);
      await offlineDb.receipts.put({
        offlineId: order.offlineId,
        orderCode: order.orderCode,
        storeId: order.storeId,
        storeName,
        cashierName,
        items: order.items,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        cashReceived: order.cashReceived,
        changeAmount: order.changeAmount,
        customerName: order.customerName,
        createdAt: order.createdAt,
        synced: false,
      });

      // Optimistically decrement cached local stock
      for (const item of order.items) {
        const prod = await offlineDb.products.get(item.productId);
        if (prod) {
          await offlineDb.products.update(item.productId, {
            stock: Math.max(0, prod.stock - item.quantity),
          });
        }
      }

      // Optimistically update active local shift totals
      if (order.localShiftId) {
        const sh = await offlineDb.shifts.get(order.localShiftId);
        if (sh && sh.status === "OPEN") {
          await offlineDb.shifts.update(order.localShiftId, {
            cashSales:
              order.paymentMethod === "CASH"
                ? sh.cashSales + order.totalAmount
                : sh.cashSales,
            nonCashSales:
              order.paymentMethod !== "CASH"
                ? sh.nonCashSales + order.totalAmount
                : sh.nonCashSales,
            syncStatus: "PENDING",
          });
        }
      }
    }
  );
  return queued;
}

export async function getTotalPendingSyncCount(storeId: string): Promise<number> {
  if (!storeId) return 0;
  try {
    const [orders, shifts, attendances] = await Promise.all([
      offlineDb.syncQueue.where("storeId").equals(storeId).count(),
      offlineDb.shifts
        .where("storeId")
        .equals(storeId)
        .filter((s) => s.syncStatus === "PENDING")
        .count(),
      offlineDb.attendances
        .where("storeId")
        .equals(storeId)
        .filter((a) => a.syncStatus === "PENDING")
        .count(),
    ]);
    return orders + shifts + attendances;
  } catch {
    return 0;
  }
}

export async function syncAllPosData(storeId: string): Promise<{
  syncedCount: number;
  failedCount: number;
}> {
  if (!storeId || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return { syncedCount: 0, failedCount: 0 };
  }

  const [pendingOrders, pendingShifts, pendingAttendances] = await Promise.all([
    offlineDb.syncQueue
      .where("storeId")
      .equals(storeId)
      .filter((o) => o.status === "PENDING" || o.status === "FAILED")
      .toArray(),
    offlineDb.shifts
      .where("storeId")
      .equals(storeId)
      .filter((s) => s.syncStatus === "PENDING")
      .toArray(),
    offlineDb.attendances
      .where("storeId")
      .equals(storeId)
      .filter((a) => a.syncStatus === "PENDING")
      .toArray(),
  ]);

  if (
    pendingOrders.length === 0 &&
    pendingShifts.length === 0 &&
    pendingAttendances.length === 0
  ) {
    return { syncedCount: 0, failedCount: 0 };
  }

  try {
    const res = await fetch("/api/pos/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attendances: pendingAttendances.map((a) => ({
          localId: a.localId,
          cashierId: a.cashierId,
          clockInAt: a.clockInAt,
          clockOutAt: a.clockOutAt,
          deviceInfo: a.deviceInfo,
        })),
        shifts: pendingShifts.map((s) => ({
          localShiftId: s.localShiftId,
          staffCashierId: s.staffCashierId,
          openingCash: s.openingCash,
          closingCash: s.closingCash,
          expectedCash: s.expectedCash,
          difference: s.difference,
          cashSales: s.cashSales,
          nonCashSales: s.nonCashSales,
          notes: s.notes,
          status: s.status,
          openedAt: s.openedAt,
          closedAt: s.closedAt,
        })),
        orders: pendingOrders,
      }),
    });

    if (!res.ok) {
      for (const o of pendingOrders) {
        await offlineDb.syncQueue.update(o.offlineId, {
          status: "FAILED",
          error: "Sync gagal",
        });
      }
      return {
        syncedCount: 0,
        failedCount:
          pendingOrders.length + pendingShifts.length + pendingAttendances.length,
      };
    }

    const data = await res.json();
    const serverShiftMap = new Map<string, string>(
      ((data.syncedShifts as { localShiftId: string; id: string }[]) ?? []).map(
        (x) => [x.localShiftId, x.id]
      )
    );

    await offlineDb.transaction(
      "rw",
      [
        offlineDb.syncQueue,
        offlineDb.receipts,
        offlineDb.shifts,
        offlineDb.attendances,
      ],
      async () => {
        for (const a of pendingAttendances) {
          await offlineDb.attendances.update(a.localId, {
            syncStatus: "SYNCED",
          });
        }
        for (const s of pendingShifts) {
          await offlineDb.shifts.update(s.localShiftId, {
            syncStatus: "SYNCED",
            serverShiftId: serverShiftMap.get(s.localShiftId) ?? s.serverShiftId,
          });
        }
        for (const o of pendingOrders) {
          await offlineDb.syncQueue.delete(o.offlineId);
          await offlineDb.receipts.update(o.offlineId, { synced: true });
        }
      }
    );

    return {
      syncedCount:
        pendingOrders.length + pendingShifts.length + pendingAttendances.length,
      failedCount: 0,
    };
  } catch {
    return {
      syncedCount: 0,
      failedCount:
        pendingOrders.length + pendingShifts.length + pendingAttendances.length,
    };
  }
}

export async function syncPendingOrders(storeId: string) {
  return syncAllPosData(storeId);
}
