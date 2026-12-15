"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { ShippingRateOption } from "@/lib/integrations/shipping-gateway";
import { trackStorePixelEvent } from "./StorePixels";

interface Props {
  store: {
    name: string;
    slug: string;
    themeColor: string;
    isVerified: boolean;
    whatsappNumber: string | null;
    qrisImageUrl: string | null;
    originCity: string;
    bankInfo: {
      bankName?: string;
      accountNumber?: string;
      accountHolder?: string;
    } | null;
  };
  product: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    price: number;
    compareAtPrice: number | null;
    weightGrams: number;
    stock: number;
    category: string;
    imageUrl: string | null;
    badge: string | null;
  };
  bumpProduct: {
    id: string;
    name: string;
    price: number;
    specialPrice: number;
    imageUrl: string | null;
    weightGrams: number;
    description: string | null;
  } | null;
}

export default function ProductSalesPageClient({
  store,
  product,
  bumpProduct,
}: Props) {
  const [qty, setQty] = useState(1);
  const [includeBump, setIncludeBump] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "TRANSFER" | "COD">(
    "COD"
  );

  const [rates, setRates] = useState<ShippingRateOption[]>([]);
  const [selectedRateIdx, setSelectedRateIdx] = useState<number>(0);
  const [codFee, setCodFee] = useState(0);
  const [loadingRates, setLoadingRates] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<{
    orderCode: string;
    totalAmount: number;
    paymentUrl: string | null;
    assignedCs: { name: string; whatsappNumber: string } | null;
  } | null>(null);

  const subtotal =
    product.price * qty +
    (includeBump && bumpProduct ? bumpProduct.specialPrice : 0);
  const totalWeightGrams =
    product.weightGrams * qty +
    (includeBump && bumpProduct ? bumpProduct.weightGrams : 0);

  const selectedRate = rates[selectedRateIdx] ?? null;
  const shippingCost = selectedRate?.cost ?? 0;
  const effectiveCodFee = paymentMethod === "COD" ? codFee : 0;
  const grandTotal = subtotal + shippingCost + effectiveCodFee;

  useEffect(() => {
    trackStorePixelEvent("ViewContent", {
      value: product.price,
      contentName: product.name,
    });
  }, [product.price, product.name]);

  async function handleCheckRates() {
    if (destinationCity.trim().length < 2) return;
    setLoadingRates(true);
    try {
      const res = await fetch("/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          destinationCity: destinationCity.trim(),
          weightGrams: totalWeightGrams,
          subtotalAmount: subtotal,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRates(data.rates ?? []);
        setSelectedRateIdx(0);
        setCodFee(data.codFee ?? 0);
      }
    } finally {
      setLoadingRates(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    trackStorePixelEvent("InitiateCheckout", {
      value: grandTotal,
      contentName: product.name,
    });

    try {
      const items = [
        { productId: product.id, quantity: qty },
        ...(includeBump && bumpProduct
          ? [{ productId: bumpProduct.id, quantity: 1 }]
          : []),
      ];

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          customerName,
          customerPhone,
          customerEmail,
          destinationCity,
          shippingAddress,
          notes,
          courier: selectedRate?.courier ?? "Kurir Toko",
          shippingService: selectedRate?.service ?? "Reguler",
          shippingCost,
          codFee: effectiveCodFee,
          paymentMethod,
          bumpFromProductId: includeBump && bumpProduct ? product.id : undefined,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses pesanan.");
        return;
      }

      trackStorePixelEvent("Purchase", {
        value: data.order.totalAmount,
        contentName: product.name,
      });

      setCreatedOrder({
        orderCode: data.order.orderCode,
        totalAmount: data.order.totalAmount,
        paymentUrl: data.order.paymentUrl ?? null,
        assignedCs: data.assignedCs ?? null,
      });
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  const targetWa =
    createdOrder?.assignedCs?.whatsappNumber || store.whatsappNumber || "";
  const cleanWa = targetWa.replace(/\D/g, "").replace(/^0/, "62");
  const waConfirmHref =
    createdOrder && cleanWa
      ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
          `Halo ${
            createdOrder.assignedCs?.name || store.name
          }, saya baru saja memesan:\nKode Nota: *${
            createdOrder.orderCode
          }*\nProduk: ${product.name} (${qty}x)${
            includeBump && bumpProduct ? ` + ${bumpProduct.name}` : ""
          }\nTotal: *${formatRupiah(
            createdOrder.totalAmount
          )}* (${paymentMethod})\nNama: ${customerName}\nAlamat: ${shippingAddress}, ${destinationCity}`
        )}`
      : null;

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900 pb-16">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href={`/s/${store.slug}`}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-[#102850]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{store.name}</span>
            {store.isVerified && (
              <BadgeCheck className="w-4 h-4 text-sky-500" />
            )}
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Checkout Aman
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Hero & Copy */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="aspect-square bg-slate-100 relative">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : null}
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-black shadow">
                  Hemat {discountPct}%
                </span>
              )}
              {product.badge && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#F07418] text-white text-xs font-extrabold shadow">
                  {product.badge}
                </span>
              )}
            </div>

            <div className="p-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {product.category} · Berat {product.weightGrams}g · Stok{" "}
                {product.stock}
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 leading-snug">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black text-[#F07418]">
                  {formatRupiah(product.price)}
                </span>
                {product.compareAtPrice &&
                  product.compareAtPrice > product.price && (
                    <span className="text-sm font-bold text-slate-400 line-through">
                      {formatRupiah(product.compareAtPrice)}
                    </span>
                  )}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {product.description ||
                  "Produk pilihan berkualitas langsung dari toko resmi. Pesan sekarang, bisa bayar QRIS, Transfer Bank, atau COD di tempat."}
              </p>
            </div>
          </div>
        </div>

        {/* Right: OrderOnline-style Single-Page Checkout Form */}
        <div className="lg:col-span-6">
          {createdOrder ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-md text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pesanan Berhasil Dibuat
                </div>
                <h2 className="text-2xl font-black text-slate-900 font-mono mt-1">
                  {createdOrder.orderCode}
                </h2>
                <div className="text-lg font-extrabold text-[#F07418] mt-1">
                  Total: {formatRupiah(createdOrder.totalAmount)}
                </div>
                {createdOrder.assignedCs && (
                  <p className="text-xs text-slate-600 mt-2">
                    Pesanan Anda ditangani langsung oleh{" "}
                    <strong>{createdOrder.assignedCs.name}</strong>.
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                {createdOrder.paymentUrl && (
                  <a
                    href={createdOrder.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-full bg-[#102850] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Bayar Sekarang (Payment Gateway)</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                {waConfirmHref && (
                  <a
                    href={waConfirmHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      Konfirmasi ke WhatsApp{" "}
                      {createdOrder.assignedCs?.name || store.name}
                    </span>
                  </a>
                )}

                <Link
                  href={`/lacak?code=${encodeURIComponent(createdOrder.orderCode)}`}
                  className="w-full py-3 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#102850] text-xs font-extrabold flex items-center justify-center gap-2"
                >
                  <Truck className="w-4 h-4 text-[#F07418]" />
                  <span>Lacak Status &amp; Resi Pesanan</span>
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md space-y-5"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-extrabold text-[#102850]">
                  Form Pemesanan Cepat
                </h2>
                <p className="text-xs text-slate-500">
                  Isi data pengiriman, cek ongkir otomatis, lalu klik Pesan Sekarang.
                </p>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    Jumlah Pembelian
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Total berat: {totalWeightGrams} gram
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(product.stock, q + 1))
                    }
                    className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Order Bump Box */}
              {bumpProduct && (
                <label className="block p-4 rounded-2xl border-2 border-dashed border-[#F07418] bg-orange-50/70 cursor-pointer space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-[#c95605]">
                    <Sparkles className="w-4 h-4 text-[#F07418]" />
                    <span>PENAWARAN SPESIAL 1-KLIK (ORDER BUMP)!</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={includeBump}
                      onChange={(e) => setIncludeBump(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#F07418]"
                    />
                    <div className="text-xs">
                      <div className="font-extrabold text-slate-900">
                        Ya! Tambahkan {bumpProduct.name} hanya{" "}
                        <span className="text-[#F07418]">
                          {formatRupiah(bumpProduct.specialPrice)}
                        </span>
                        {bumpProduct.specialPrice < bumpProduct.price && (
                          <span className="text-slate-400 line-through ml-1.5">
                            {formatRupiah(bumpProduct.price)}
                          </span>
                        )}
                      </div>
                      {bumpProduct.description && (
                        <p className="text-slate-600 mt-0.5 line-clamp-2">
                          {bumpProduct.description}
                        </p>
                      )}
                    </div>
                  </div>
                </label>
              )}

              {/* Buyer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama penerima"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    No. WhatsApp Aktif *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {/* Destination City + Auto Shipping Calculator */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Kota / Kecamatan Tujuan (Cek Ongkir dari {store.originCity}) *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    onBlur={() => void handleCheckRates()}
                    placeholder="Contoh: Bandung / Jakarta Selatan / Surabaya"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCheckRates()}
                    disabled={loadingRates}
                    className="px-4 py-2.5 rounded-xl bg-[#102850] text-white text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    {loadingRates ? "..." : "Cek Ongkir"}
                  </button>
                </div>

                {rates.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {rates.map((r, idx) => (
                      <button
                        key={`${r.courier}-${r.service}`}
                        type="button"
                        onClick={() => setSelectedRateIdx(idx)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedRateIdx === idx
                            ? "border-[#F07418] bg-orange-50/70"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                          <span>
                            {r.courier} {r.service}
                          </span>
                          <span className="text-[#F07418]">
                            {formatRupiah(r.cost)}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Est. {r.etd} {r.supportsCod ? "· Bisa COD" : ""}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alamat Lengkap Pengiriman *
                </label>
                <textarea
                  required
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Nama jalan, RT/RW, patokan rumah..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Warna, ukuran, varian..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Metode Pembayaran *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "COD", label: "COD (Bayar di Tempat)", icon: Truck },
                      { id: "QRIS", label: "QRIS", icon: QrCode },
                      { id: "TRANSFER", label: "Transfer Bank", icon: CreditCard },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 cursor-pointer ${
                          active
                            ? "border-[#102850] bg-[#102850] text-white"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[11px] font-bold">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal Produk</span>
                  <span className="font-bold">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Ongkos Kirim{" "}
                    {selectedRate ? `(${selectedRate.courier} ${selectedRate.service})` : ""}
                  </span>
                  <span className="font-bold">
                    {shippingCost > 0 ? formatRupiah(shippingCost) : "Rp 0"}
                  </span>
                </div>
                {effectiveCodFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Biaya Admin COD</span>
                    <span className="font-bold">
                      {formatRupiah(effectiveCodFee)}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-black text-[#102850]">
                  <span>Total Bayar</span>
                  <span className="text-[#F07418]">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || product.stock <= 0}
                className="w-full py-4 rounded-full bg-[#F07418] hover:opacity-95 text-white text-sm font-extrabold shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? "Memproses Pesanan..."
                  : product.stock <= 0
                  ? "Stok Habis"
                  : `Pesan Sekarang · ${formatRupiah(grandTotal)}`}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

