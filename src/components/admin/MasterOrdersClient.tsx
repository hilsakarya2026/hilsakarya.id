"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export interface MasterOrderRow {
  id: string;
  orderCode: string;
  channel: "ONLINE" | "POS";
  storeName: string;
  storeSlug: string;
  customerName: string;
  customerPhone: string;
  itemsSummary: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  isRts: boolean;
  courier: string | null;
  trackingNumber: string | null;
  createdAt: string;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-700 border-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-700 border-sky-200",
  SHIPPED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default function MasterOrdersClient({
  initialOrders,
}: {
  initialOrders: MasterOrderRow[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<"ALL" | "ONLINE" | "POS">("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  function handleManualRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  }

  const filtered = initialOrders.filter((o) => {
    const matchChannel = channelFilter === "ALL" || o.channel === channelFilter;
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "RTS" ? o.isRts : o.status === statusFilter);
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      o.orderCode.toLowerCase().includes(q) ||
      o.storeName.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      (o.trackingNumber ?? "").toLowerCase().includes(q);
    return matchChannel && matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102850] tracking-tight">
            Monitor Pesanan Lintas Toko
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau transaksi Online &amp; Kasir POS, resi ekspedisi, serta status RTS seluruh merchant secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Sinkronkan</span>
          </button>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kode order, toko, resi..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "ALL", label: "Semua Status" },
            { id: "PENDING_PAYMENT", label: "Menunggu Bayar" },
            { id: "CONFIRMED", label: "Diproses" },
            { id: "SHIPPED", label: "Dikirim" },
            { id: "COMPLETED", label: "Selesai" },
            { id: "CANCELLED", label: "Dibatalkan" },
            { id: "RTS", label: "RTS" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === s.id
                  ? "bg-[#102850] text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-full bg-white border border-slate-200 p-0.5">
          {(["ALL", "ONLINE", "POS"] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannelFilter(ch)}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                channelFilter === ch
                  ? "bg-[#F07418] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {ch === "ALL" ? "Semua Kanal" : ch}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Order &amp; Kanal</th>
                <th className="py-3.5 px-4">Toko</th>
                <th className="py-3.5 px-4">Pembeli &amp; Ekspedisi</th>
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">Total &amp; Metode</th>
                <th className="py-3.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                    <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Tidak ada pesanan yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">
                          {order.orderCode}
                        </span>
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
                      <div className="text-xs text-slate-400 mt-0.5">
                        {formatDateTimeID(order.createdAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/s/${order.storeSlug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-bold text-[#102850] hover:text-[#F07418]"
                      >
                        <span>{order.storeName}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {order.customerName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {order.customerPhone}
                      </div>
                      {order.courier && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 mt-0.5">
                          <Truck className="w-3 h-3 text-[#F07418]" />
                          <span>
                            {order.courier}
                            {order.trackingNumber ? ` · ${order.trackingNumber}` : ""}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                      {order.itemsSummary}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">
                        {formatRupiah(order.totalAmount)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.paymentMethod} ·{" "}
                        <span
                          className={
                            order.paymentStatus === "PAID"
                              ? "text-emerald-700 font-bold"
                              : "text-slate-400"
                          }
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            STATUS_BADGE[order.status] ??
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.isRts && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                            <AlertTriangle className="w-3 h-3" />
                            RTS
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

