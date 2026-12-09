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
  createdAt: string;
  status: "PENDING" | "SYNCING" | "FAILED";
  error?: string;
}

export interface LocalReceipt {
  offlineId: string;
  orderCode: string;
  storeId: string;
  storeName: string;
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

  constructor() {
    super("HilsaKaryaPOSDB");
    this.version(1).stores({
      products: "id, storeId, barcode, sku, category",
      syncQueue: "offlineId, storeId, status, createdAt",
      receipts: "offlineId, storeId, createdAt, synced",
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

export async function queueOfflineOrder(
  order: Omit<QueuedPosOrder, "status">,
  storeName: string
) {
  const queued: QueuedPosOrder = { ...order, status: "PENDING" };
  await offlineDb.transaction(
    "rw",
    offlineDb.syncQueue,
    offlineDb.products,
    offlineDb.receipts,
    async () => {
      await offlineDb.syncQueue.put(queued);
      await offlineDb.receipts.put({
        offlineId: order.offlineId,
        orderCode: order.orderCode,
        storeId: order.storeId,
        storeName,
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
    }
  );
  return queued;
}

export async function syncPendingOrders(storeId: string): Promise<{
  syncedCount: number;
  failedCount: number;
}> {
  const pending = await offlineDb.syncQueue
    .where("storeId")
    .equals(storeId)
    .filter((o) => o.status === "PENDING" || o.status === "FAILED")
    .toArray();

  if (pending.length === 0) {
    return { syncedCount: 0, failedCount: 0 };
  }

  let syncedCount = 0;
  let failedCount = 0;

  for (const order of pending) {
    await offlineDb.syncQueue.update(order.offlineId, { status: "SYNCING" });
    try {
      const res = await fetch("/api/pos/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orders: [order] }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        await offlineDb.syncQueue.update(order.offlineId, {
          status: "FAILED",
          error: errData.error || "Sync failed",
        });
        failedCount++;
        continue;
      }

      await offlineDb.syncQueue.delete(order.offlineId);
      await offlineDb.receipts.update(order.offlineId, { synced: true });
      syncedCount++;
    } catch {
      await offlineDb.syncQueue.update(order.offlineId, {
        status: "FAILED",
        error: "Offline / network error",
      });
      failedCount++;
    }
  }

  return { syncedCount, failedCount };
}

