"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ExternalLink,
  MessageCircle,
  Printer,
  ShoppingBag,
  Truck,
} from "lucide-react";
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
  courier: string;
  trackingNumber: string;
  isRts?: boolean;
  csAgentName?: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    priceAtPurchase: number;
    productName: string;
  }[];
}

const STATUS_META: Record<string, { label: string; cls: string }> = {
  PENDING_PAYMENT: {
    label: "Menunggu Bayar",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  CONFIRMED: {
    label: "Dibayar / Diproses",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  SHIPPED: {
    label: "Dikirim",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  COMPLETED: {
    label: "Selesai",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  CANCELLED: {
    label: "Dibatalkan",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
};

const STATUS_OPTIONS = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const;

const COURIER_PRESETS = [
  "JNE",
  "J&T Express",
  "SAP Express",
  "Ninja Xpress",
  "ID Express",
  "SiCepat",
  "AnterAja",
  "GoSend / Grab",
  "Kurir Toko / COD",
];

function normalizeWaPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export default function MerchantOrdersClient({
  storeName,
  initialOrders,
}: {
  storeName: string;
  initialOrders: MerchantOrderItem[];
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [shippingDrafts, setShippingDrafts] = useState<
    Record<string, { courier: string; trackingNumber: string }>
  >({});

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  const filteredOrders =
    filterStatus === "ALL"
      ? initialOrders
      : initialOrders.filter((o) => o.status === filterStatus);

  function getDraft(order: MerchantOrderItem) {
    return (
      shippingDrafts[order.id] ?? {
        courier: order.courier || "JNE",
        trackingNumber: order.trackingNumber || "",
      }
    );
  }

  async function updateOrder(
    orderId: string,
    payload: {
      status: string;
      courier?: string;
      trackingNumber?: string;
      isRts?: boolean;
    }
  ) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/dashboard/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  function buildShippingWaLink(order: MerchantOrderItem, courier: string, resi: string) {
    const phone = normalizeWaPhone(order.customerPhone);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://hilsakarya.id";
    const trackUrl = `${origin}/lacak?code=${encodeURIComponent(order.orderCode)}`;
    const msg = [
      `Halo *${order.customerName}*, pesanan Anda di *${storeName}* (${order.orderCode}) sedang dikirim!`,
      courier ? `Kurir: *${courier}*` : "",
      resi ? `No. Resi: *${resi}*` : "",
      `Pantau status pesanan Anda di sini:`,
      trackUrl,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${phone ?? ""}?text=${encodeURIComponent(msg)}`;
  }

  async function requestAutoPickup(orderId: string, courier: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/dashboard/orders/${orderId}/pickup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courier }),
      });
      if (res.ok) {
        const data = await res.json();
        setShippingDrafts((prev) => ({
          ...prev,
          [orderId]: {
            courier: data.order?.courier || courier,
            trackingNumber: data.trackingNumber || data.order?.trackingNumber || "",
          },
        }));
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Pesanan Masuk, Pengiriman &amp; Tracking
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Konfirmasi pembayaran, input kurir &amp; nomor resi, lalu kirim tautan lacak otomatis ke pembeli.
          </p>
        </div>
        <Link
          href="/lacak"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#102850] hover:bg-slate-50 shrink-0"
        >
          <Truck className="w-3.5 h-3.5 text-[#F07418]" />
          <span>Halaman Lacak (/lacak)</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "ALL", label: `Semua (${initialOrders.length})` },
          ...STATUS_OPTIONS.map((st) => ({
            id: st,
            label: `${STATUS_META[st].label} (${
              initialOrders.filter((o) => o.status === st).length
            })`,
          })),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filterStatus === tab.id
                ? "bg-[#102850] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            Tidak ada pesanan pada filter ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const draft = getDraft(order);
            const meta = STATUS_META[order.status] ?? {
              label: order.status,
              cls: "bg-slate-100 text-slate-700 border-slate-200",
            };
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 flex flex-wrap items-center gap-2">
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
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.cls}`}
                      >
                        {meta.label}
                      </span>
                      {order.csAgentName && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                          CS: {order.csAgentName}
                        </span>
                      )}
                      {order.isRts && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-600 text-white">
                          <AlertTriangle className="w-3 h-3" />
                          RTS / Retur
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-slate-600 mt-0.5">
                      {formatDateTimeID(order.createdAt)} · Metode:{" "}
                      <span className="font-bold text-slate-700">
                        {order.paymentMethod}
                      </span>
                      {order.paidAt && (
                        <span className="text-emerald-700 font-semibold">
                          {" "}
                          · Lunas {formatDateTimeID(order.paidAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-base font-extrabold text-slate-900">
                      {formatRupiah(order.totalAmount)}
                    </div>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        void updateOrder(order.id, { status: e.target.value })
                      }
                      className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                      Pembeli &amp; Alamat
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

                {/* Shipping & Logistic Tracking Controls for Online Orders */}
                {order.channel === "ONLINE" && order.status !== "CANCELLED" && (
                  <div className="pt-3 border-t border-slate-100 bg-slate-50/80 -mx-5 -mb-5 px-5 py-3.5 rounded-b-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#102850]">
                        <Truck className="w-3.5 h-3.5 text-[#F07418]" />
                        Pengiriman:
                      </span>
                      <select
                        value={draft.courier}
                        onChange={(e) =>
                          setShippingDrafts((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, courier: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        {COURIER_PRESETS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={draft.trackingNumber}
                        onChange={(e) =>
                          setShippingDrafts((prev) => ({
                            ...prev,
                            [order.id]: {
                              ...draft,
                              trackingNumber: e.target.value,
                            },
                          }))
                        }
                        placeholder="Masukkan Nomor Resi..."
                        className="flex-1 min-w-[170px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() =>
                          void requestAutoPickup(order.id, draft.courier)
                        }
                        className="px-3.5 py-1.5 rounded-full bg-[#F07418] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                      >
                        Request Pick-Up / Auto-AWB
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() =>
                          void updateOrder(order.id, {
                            status:
                              order.status === "COMPLETED"
                                ? "COMPLETED"
                                : "SHIPPED",
                            courier: draft.courier,
                            trackingNumber: draft.trackingNumber.trim(),
                          })
                        }
                        className="px-3.5 py-1.5 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                      >
                        Simpan Resi &amp; Kirim
                      </button>

                      <a
                        href={buildShippingWaLink(
                          order,
                          draft.courier,
                          draft.trackingNumber.trim()
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Info Resi WA</span>
                      </a>

                      <Link
                        href={`/dashboard/orders/${order.id}/label`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-300 text-slate-800 text-xs font-extrabold hover:bg-slate-100"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Cetak Label</span>
                      </Link>

                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() =>
                          void updateOrder(order.id, {
                            status: order.status,
                            isRts: !order.isRts,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          order.isRts
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-200/70 text-slate-600 hover:bg-red-50 hover:text-red-700"
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>{order.isRts ? "Batalkan RTS" : "Tandai RTS"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
