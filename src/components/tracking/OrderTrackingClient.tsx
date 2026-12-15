"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export interface TrackedOrder {
  orderCode: string;
  channel: string;
  status: string;
  paymentMethod: string;
  totalAmount: number;
  courier: string | null;
  trackingNumber: string | null;
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  store: {
    name: string;
    slug: string;
    whatsappNumber: string | null;
    themeColor: string;
  };
  items: { name: string; quantity: number; priceAtPurchase: number }[];
}

export default function OrderTrackingClient({
  initialCode,
  initialOrder = null,
  initialError = null,
}: {
  initialCode: string;
  initialOrder?: TrackedOrder | null;
  initialError?: string | null;
}) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [order, setOrder] = useState<TrackedOrder | null>(initialOrder);
  const [copiedResi, setCopiedResi] = useState(false);

  async function lookup(targetCode: string) {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?code=${encodeURIComponent(clean)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Pesanan tidak ditemukan.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Gangguan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void lookup(code);
  }

  function copyResi(resi: string) {
    navigator.clipboard?.writeText(resi);
    setCopiedResi(true);
    setTimeout(() => setCopiedResi(false), 2000);
  }

  const stepIndex = !order
    ? 0
    : order.status === "CANCELLED"
    ? -1
    : order.status === "COMPLETED"
    ? 4
    : order.status === "SHIPPED"
    ? 3
    : order.status === "CONFIRMED"
    ? 2
    : 1;

  const timeline = order
    ? [
        {
          step: 1,
          title: "Pesanan Dibuat",
          time: formatDateTimeID(order.createdAt),
          done: stepIndex >= 1,
        },
        {
          step: 2,
          title: "Pembayaran Dikonfirmasi",
          time: order.paidAt ? formatDateTimeID(order.paidAt) : "Menunggu konfirmasi toko",
          done: stepIndex >= 2,
        },
        {
          step: 3,
          title: "Dalam Pengiriman",
          time: order.shippedAt
            ? `${formatDateTimeID(order.shippedAt)}${
                order.courier ? ` · ${order.courier}` : ""
              }`
            : "Belum dikirim",
          done: stepIndex >= 3,
        },
        {
          step: 4,
          title: "Pesanan Selesai & Diterima",
          time: order.deliveredAt
            ? formatDateTimeID(order.deliveredAt)
            : "Menunggu penerimaan",
          done: stepIndex >= 4,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-extrabold text-base text-[#102850]"
          >
            <img
              src="/logo-mark.png"
              alt="hilsakarya.id"
              className="w-8 h-8 object-contain"
            />
            <span>HILSAKARYA.ID</span>
          </Link>
          <Link
            href="/toko"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#102850]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Direktori Toko</span>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#F07418] text-xs font-extrabold">
            <Truck className="w-3.5 h-3.5" />
            <span>Logistic Tracking &amp; Monitoring</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102850]">
            Lacak Status Pesanan Anda
          </h1>
          <p className="text-sm text-slate-600">
            Masukkan kode nota pesanan (contoh: <code className="font-mono font-bold">HK-2026...</code>) untuk melihat status pembayaran dan pengiriman secara real-time.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Masukkan Kode Pesanan (misal: HK-20261215-XXXX)"
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-sm font-mono font-bold focus:outline-none focus:border-[#F07418]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-[#F07418] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-60 cursor-pointer shrink-0"
          >
            {loading ? "Mencari..." : "Lacak Pesanan"}
          </button>
        </form>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3.5 text-xs font-semibold text-red-700 text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs font-bold text-slate-500">
                  Toko:{" "}
                  <Link
                    href={`/s/${order.store.slug}`}
                    className="text-[#102850] font-extrabold hover:underline"
                  >
                    {order.store.name}
                  </Link>
                </div>
                <div className="text-lg font-black text-slate-900 font-mono mt-0.5">
                  {order.orderCode}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-xs text-slate-500">Total Pembayaran</div>
                <div className="text-lg font-black text-[#F07418]">
                  {formatRupiah(order.totalAmount)}
                </div>
              </div>
            </div>

            {order.status === "CANCELLED" ? (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-red-700">
                <XCircle className="w-6 h-6 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold">Pesanan Dibatalkan</div>
                  <div className="text-xs">
                    Pesanan ini telah dibatalkan. Hubungi toko jika Anda memerlukan bantuan.
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {timeline.map((t) => (
                  <div key={t.step} className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        t.done
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {t.done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div
                        className={`text-sm font-extrabold ${
                          t.done ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500">{t.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(order.courier || order.trackingNumber) && (
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    Informasi Pengiriman
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {order.courier || "Kurir"}{" "}
                    {order.trackingNumber && (
                      <span className="font-mono text-[#102850]">
                        · {order.trackingNumber}
                      </span>
                    )}
                  </div>
                </div>
                {order.trackingNumber && (
                  <button
                    type="button"
                    onClick={() => copyResi(order.trackingNumber!)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedResi ? "Resi Disalin!" : "Salin No. Resi"}</span>
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <Package className="w-3.5 h-3.5" />
                <span>Daftar Produk</span>
              </div>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs bg-slate-50 px-3.5 py-2.5 rounded-xl"
                >
                  <span className="font-semibold text-slate-800">
                    {item.name} ({item.quantity}x)
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatRupiah(item.priceAtPurchase * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {order.store.whatsappNumber && (
              <a
                href={`https://wa.me/${order.store.whatsappNumber.replace(
                  /^0/,
                  "62"
                ).replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Halo ${order.store.name}, saya ingin menanyakan status pesanan ${order.orderCode}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi Penjual via WhatsApp</span>
              </a>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
