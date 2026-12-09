"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export interface MerchantOrderItem {
  id: string;
  orderCode: string;
  channel: "ONLINE" | "POS";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string | null;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    priceAtPurchase: number;
    productName: string;
  }[];
}

const STATUS_OPTIONS = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
] as const;

export default function MerchantOrdersClient({
  initialOrders,
}: {
  initialOrders: MerchantOrderItem[];
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  const orders = initialOrders;

  async function updateStatus(orderId: string, nextStatus: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/dashboard/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Pesanan Masuk
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Periksa detail pengiriman pembeli dan perbarui status pemenuhan pesanan.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            Belum ada pesanan masuk untuk toko Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <span>{order.orderCode}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        order.channel === "POS"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {order.channel}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-600">
                    {formatDateTimeID(order.createdAt)} · Metode:{" "}
                    <span className="font-bold text-slate-600">
                      {order.paymentMethod}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-base font-extrabold text-slate-900">
                    {formatRupiah(order.totalAmount)}
                  </div>
                  <select
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                    Pembeli & Alamat
                  </div>
                  <div className="font-bold text-slate-800 text-sm">
                    {order.customerName} ({order.customerPhone})
                  </div>
                  <div className="text-slate-500">{order.customerEmail}</div>
                  <div className="text-slate-600 leading-relaxed">
                    {order.shippingAddress}
                  </div>
                  {order.notes && (
                    <div className="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg inline-block mt-1">
                      Catatan: {order.notes}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                    Rincian Item
                  </div>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-slate-700 bg-slate-50 px-3 py-2 rounded-xl"
                    >
                      <span className="font-semibold">
                        {item.productName} ({item.quantity}x)
                      </span>
                      <span className="font-bold">
                        {formatRupiah(item.priceAtPurchase * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

