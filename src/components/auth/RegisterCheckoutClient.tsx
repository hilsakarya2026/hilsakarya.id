"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
  ThumbsUp,
  Wallet,
} from "lucide-react";
import type { SubscriptionPlanDef } from "@/lib/plans";

interface RegisterCheckoutClientProps {
  platformName: string;
  primaryColor: string;
  plan: SubscriptionPlanDef;
  initialYearly?: boolean;
}

type PaymentOptionId = "CREDIT_CARD" | "BCA_VA" | "BNI_VA" | "QRIS" | "GOPAY";

const PAYMENT_OPTIONS: {
  id: PaymentOptionId;
  label: string;
  renderLogo: () => React.ReactNode;
}[] = [
  {
    id: "CREDIT_CARD",
    label: "Credit Card",
    renderLogo: () => (
      <span className="inline-flex items-center gap-1.5">
        <span className="text-[11px] font-black italic text-[#1A1F71]">VISA</span>
        <svg viewBox="0 0 32 20" className="h-4 w-auto" aria-hidden="true">
          <circle cx="11" cy="10" r="7.5" fill="#EB001B" />
          <circle cx="21" cy="10" r="7.5" fill="#F79E1B" opacity="0.92" />
        </svg>
      </span>
    ),
  },
  {
    id: "BCA_VA",
    label: "BCA Virtual Account",
    renderLogo: () => (
      <span className="text-xs font-black italic text-[#0060AF] tracking-tight">
        BCA
      </span>
    ),
  },
  {
    id: "BNI_VA",
    label: "BNI Virtual Account",
    renderLogo: () => (
      <span className="inline-flex items-center gap-1">
        <span className="w-4 h-4 rounded-xs bg-[#F15A22] text-white text-[8px] font-black flex items-center justify-center">
          46
        </span>
        <span className="text-xs font-black text-[#005E6A]">BNI</span>
      </span>
    ),
  },
  {
    id: "QRIS",
    label: "QRIS Instan",
    renderLogo: () => (
      <span className="text-xs font-black text-[#102850]">
        QR<span className="text-[#F07418]">IS</span>
      </span>
    ),
  },
  {
    id: "GOPAY",
    label: "GoPay",
    renderLogo: () => (
      <span className="inline-flex items-center gap-1">
        <span className="w-4 h-4 rounded-full bg-[#00AED6] text-white flex items-center justify-center">
          <Wallet className="w-2.5 h-2.5" />
        </span>
        <span className="text-xs font-extrabold text-slate-900">gopay</span>
      </span>
    ),
  },
];

const BUILTIN_COUPONS: Record<string, number> = {
  HILSA10: 10,
  UMKM20: 20,
};

function formatRp(amount: number) {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export default function RegisterCheckoutClient({
  platformName,
  primaryColor,
  plan,
  initialYearly = false,
}: RegisterCheckoutClientProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOptionId>("CREDIT_CARD");
  const [isYearlyBump, setIsYearlyBump] = useState(initialYearly);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    percent: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    invoiceCode: string;
    totalAmount: number;
    paymentMethodLabel: string;
    paymentUrl: string | null;
    storeSlug: string | null;
  } | null>(null);

  const baseCompareAt = isYearlyBump
    ? plan.yearlyNormalPrice
    : plan.monthlyCompareAt;
  const basePrice = isYearlyBump ? plan.yearlyPromoPrice : plan.monthlyPrice;
  const discountAmount = appliedCoupon
    ? Math.round((basePrice * appliedCoupon.percent) / 100)
    : 0;
  const finalTotal = Math.max(0, basePrice - discountAmount);

  function handleApplyCoupon() {
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon(null);
      return;
    }
    const percent = BUILTIN_COUPONS[code];
    if (!percent) {
      setAppliedCoupon(null);
      setCouponError("Kode kupon tidak ditemukan atau sudah berakhir.");
      return;
    }
    setAppliedCoupon({ code, percent });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          storeName: storeName.trim() || undefined,
          whatsappNumber: whatsappNumber.trim(),
          email: email.trim(),
          password,
          city: city.trim() || undefined,
          workspaceMode: "HYBRID",
          planTier: plan.slug,
          billingCycle: isYearlyBump ? "YEARLY" : "MONTHLY",
          subscriptionPaymentMethod: paymentMethod,
          couponCode: appliedCoupon?.code,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses pendaftaran.");
        setSubmitting(false);
        return;
      }

      // Sign the merchant in automatically so their dashboard is immediately accessible
      await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      const selectedOpt = PAYMENT_OPTIONS.find((o) => o.id === paymentMethod);
      setCheckoutSuccess({
        invoiceCode: data.subscription?.invoiceCode || "INV-HK-NEW",
        totalAmount: data.subscription?.totalAmount ?? finalTotal,
        paymentMethodLabel: selectedOpt?.label || paymentMethod,
        paymentUrl: data.subscription?.paymentUrl ?? null,
        storeSlug: data.store?.slug ?? null,
      });
      setSubmitting(false);
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  }

  if (checkoutSuccess) {
    return (
      <div className="min-h-screen bg-[#EFF2F5] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-9 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[#102850]">
              Akun &amp; Pesanan Paket Berhasil Dibuat!
            </h1>
            <p className="text-sm text-slate-600">
              Invoice <strong className="font-mono text-[#102850]">{checkoutSuccess.invoiceCode}</strong>{" "}
              untuk paket <strong>{platformName} {plan.displayName}</strong>{" "}
              ({isYearlyBump ? "1 Tahun" : "Bulanan"}).
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-left space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Metode Pembayaran</span>
              <span className="font-extrabold text-[#102850]">
                {checkoutSuccess.paymentMethodLabel}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Tagihan</span>
              <span className="font-black text-[#F07418]">
                {formatRp(checkoutSuccess.totalAmount)}
              </span>
            </div>
            {checkoutSuccess.storeSlug && (
              <div className="flex justify-between">
                <span className="text-slate-500">Alamat Etalase</span>
                <span className="font-mono font-bold text-[#102850]">
                  /s/{checkoutSuccess.storeSlug}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            {checkoutSuccess.paymentUrl && (
              <a
                href={checkoutSuccess.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-lg bg-[#F07418] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 shadow-md"
              >
                <span>Lanjutkan Pembayaran Sekarang</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => router.replace("/dashboard")}
              className="w-full py-3.5 px-6 rounded-lg text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <span>Buka Dashboard Toko Saya</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EFF2F5] py-8 sm:py-12 px-4">
      <div className="max-w-[920px] mx-auto space-y-6">
        {/* Top Centered Plan Heading (Screenshot 3) */}
        <div className="text-center space-y-1.5">
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#102850] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ganti Paket Langganan</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {platformName} {plan.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Tingkatkan Penjualan dan Konversi dengan {platformName}
          </p>
        </div>

        {/* Main 2-Column Checkout Card (Exact Screenshot 3 Layout) */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* LEFT COLUMN: Data Penerima + Metode Pembayaran + Yearly Bump + CTA */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            {/* Trust Badges Header */}
            <div className="flex items-center justify-center gap-8 pb-2 text-slate-400">
              <div className="inline-flex items-center gap-2">
                <Lock className="w-6 h-6 stroke-[1.8]" />
                <div className="text-[10px] font-extrabold leading-tight uppercase tracking-wide">
                  <div>Transaksi</div>
                  <div>Aman</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-2">
                <ThumbsUp className="w-6 h-6 stroke-[1.8]" />
                <div className="text-[10px] font-extrabold leading-tight uppercase tracking-wide">
                  <div>Jaminan</div>
                  <div>Kepuasan</div>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {/* Data Penerima & Akun */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">
                  Data Penerima:
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full px-3.5 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
              />

              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Nama Toko / Usaha Anda (opsional)"
                className="w-full px-3.5 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
              />

              <input
                type="tel"
                required
                minLength={8}
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="No. WhatsApp Anda"
                className="w-full px-3.5 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
              />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Anda"
                className="w-full px-3.5 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Buat Password Akun (minimal 6 karakter)"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Masukkan Kota / Kecamatan"
                className="w-full px-3.5 py-2.5 rounded border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#102850]"
              />
            </div>

            {/* Metode Pembayaran (Exact Screenshot 3 Radio Stack) */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">
                  Metode Pembayaran:
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="rounded border border-slate-200 divide-y divide-slate-200 overflow-hidden">
                {PAYMENT_OPTIONS.map((opt) => {
                  const selected = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                        selected ? "bg-sky-50/50" : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={opt.id}
                        checked={selected}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-[#102850] w-4 h-4 shrink-0"
                      />
                      <span className="w-14 flex items-center justify-center shrink-0">
                        {opt.renderLogo()}
                      </span>
                      <span className="text-sm font-semibold text-slate-800">
                        {opt.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Yearly Promo Order Bump Box (Red Dashed Border + Yellow Header — Exact Screenshot 3) */}
            <div className="rounded-md border-2 border-dashed border-red-600 bg-[#FFFBE6] p-4 space-y-2.5">
              <label className="flex items-center gap-2.5 rounded bg-[#F5D061] px-3.5 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isYearlyBump}
                  onChange={(e) => setIsYearlyBump(e.target.checked)}
                  className="w-4 h-4 accent-[#102850] shrink-0"
                />
                <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {platformName} {plan.displayName} (1 Tahun)
                </span>
              </label>

              <p className="text-xs font-extrabold text-red-600 underline leading-relaxed">
                GRATIS biaya langganan 2 BULAN jika berlangganan langsung selama
                1 tahun
              </p>

              <p className="text-xs text-slate-700 leading-relaxed">
                Harga normal {platformName} {plan.displayName} 1 tahun adalah{" "}
                <strong>{formatRp(plan.yearlyNormalPrice)}</strong>. Namun jika
                Anda berlangganan langsung selama 1 tahun, Anda mendapatkan
                potongan biaya langganan 2 bulan, sehingga cukup bayar{" "}
                <strong>{formatRp(plan.yearlyPromoPrice)}</strong> saja. Silakan
                centang checkbox di atas!
              </p>
            </div>

            {/* Primary Orange PESAN SEKARANG Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-md bg-[#F07418] text-white font-extrabold text-sm sm:text-base tracking-wider uppercase shadow-md hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? "MEMPROSES PESANAN..." : "PESAN SEKARANG"}</span>
              <span className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          </div>

          {/* RIGHT COLUMN: Brand Box + Yang Anda Dapatkan + Rincian Pesanan + Kupon */}
          <div className="lg:col-span-5 bg-[#F8FAFC] border-t lg:border-t-0 lg:border-l border-slate-200/80 p-6 sm:p-8 space-y-6">
            {/* Brand Logo Square */}
            <div className="bg-white rounded-md border border-slate-200 p-6 flex flex-col items-center justify-center gap-2 shadow-2xs">
              <img
                src="/logo-mark.png"
                alt={platformName}
                className="w-24 h-24 object-contain"
              />
              <div
                className="text-lg font-extrabold tracking-tight uppercase"
                style={{ color: primaryColor }}
              >
                {platformName}
              </div>
              <div className="text-[10px] font-bold tracking-[0.22em] text-slate-400 uppercase">
                KARYA &amp; SOLUSI
              </div>
            </div>

            {/* Yang Anda Dapatkan */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">
                  Yang Anda Dapatkan:
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <ul className="space-y-2 text-xs text-slate-600">
                {[
                  "Solusi end-to-end bisnis online & kasir POS offline dalam satu dashboard",
                  "Akses tutorial lengkap & panduan setup toko",
                  "Gratis support & pembaruan fitur berkala",
                  "Gratis konsultasi setup toko & iklan bersama tim kami",
                ].map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2 leading-snug">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 stroke-[2.8]" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* RINCIAN PESANAN Box */}
            <div className="rounded-md border border-sky-300 bg-white p-4 space-y-3 text-xs">
              <div className="font-extrabold uppercase tracking-wider text-slate-700 underline decoration-slate-400">
                RINCIAN PESANAN:
              </div>

              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-slate-700">
                  {platformName} {plan.displayName}
                  {isYearlyBump ? " (1 Tahun)" : " (Bulanan)"}
                </span>
                <div className="text-right shrink-0">
                  <div className="line-through text-red-500 text-[11px]">
                    {formatRp(baseCompareAt)}
                  </div>
                  <div className="font-bold text-slate-800">
                    {formatRp(basePrice)}
                  </div>
                </div>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Kupon ({appliedCoupon.code})</span>
                  <span>- {formatRp(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between font-bold text-slate-700">
                <span>Kode Unik</span>
                <span>Rp0</span>
              </div>

              <div className="pt-2.5 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-900">
                <span>Total</span>
                <span>{formatRp(finalTotal)}</span>
              </div>
            </div>

            {/* GUNAKAN KODE KUPON */}
            <div className="space-y-2">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                GUNAKAN KODE KUPON:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Contoh: HILSA10"
                  className="flex-1 px-3 py-2 rounded border border-slate-200 bg-white text-xs font-mono uppercase focus:outline-none focus:border-[#102850]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-3.5 py-2 rounded bg-[#102850] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
                >
                  Pakai
                </button>
              </div>
              {couponError && (
                <p className="text-[11px] font-semibold text-red-600">
                  {couponError}
                </p>
              )}
              {appliedCoupon && (
                <p className="text-[11px] font-bold text-emerald-700">
                  Kupon {appliedCoupon.code} aktif — hemat {appliedCoupon.percent}%!
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

