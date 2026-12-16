"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  MessageCircle,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { ShippingRateOption } from "@/lib/integrations/shipping-gateway";

export interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  weightGrams?: number;
  stock: number;
  category: string;
  imageUrl: string | null;
  badge: string | null;
}

export interface StorefrontData {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  themeColor: string;
  layoutStyle: "LINK_BIO_MOBILE" | "RETAIL_GRID";
  isVerified: boolean;
  whatsappNumber: string | null;
  originCity?: string;
  qrisImageUrl?: string | null;
  paymentPreferences?: {
    enableQris: boolean;
    enableVa: boolean;
    enableEwallet: boolean;
    enableCod: boolean;
  };
  bankInfo?: {
    bankName?: string;
    accountNumber?: string;
    accountHolder?: string;
  } | null;
  codConfig?: {
    enabled?: boolean;
    maxRadiusKm?: number;
    flatFee?: number;
    notes?: string;
  } | null;
  products: StorefrontProduct[];
}

interface CartItem {
  product: StorefrontProduct;
  quantity: number;
}

interface CreatedOrder {
  orderCode: string;
  totalAmount: number;
  paymentMethod: "QRIS" | "TRANSFER" | "COD";
  paymentUrl?: string | null;
  customerName: string;
  assignedCs?: { name: string; whatsappNumber: string } | null;
  items: { quantity: number; priceAtPurchase: number; product: { name: string } }[];
}

interface StorefrontClientProps {
  store: StorefrontData;
  platformName: string;
}

export default function StorefrontClient({
  store,
  platformName,
}: StorefrontClientProps) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<"cart" | "checkout" | "receipt">(
    "cart"
  );
  const [activeProduct, setActiveProduct] = useState<StorefrontProduct | null>(
    null
  );
  const [copiedLink, setCopiedLink] = useState(false);

  // Checkout form state
  const payPrefs = store.paymentPreferences ?? {
    enableQris: true,
    enableVa: true,
    enableEwallet: true,
    enableCod: true,
  };
  const availablePaymentOptions = (
    [
      payPrefs.enableQris || payPrefs.enableEwallet
        ? { id: "QRIS" as const, label: "QRIS / E-Wallet", icon: QrCode }
        : null,
      payPrefs.enableVa
        ? { id: "TRANSFER" as const, label: "Transfer / VA", icon: CreditCard }
        : null,
      payPrefs.enableCod
        ? { id: "COD" as const, label: "COD", icon: Truck }
        : null,
    ] as const
  ).filter((item): item is NonNullable<typeof item> => item !== null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "QRIS" | "TRANSFER" | "COD"
  >(() => availablePaymentOptions[0]?.id ?? "QRIS");
  const [shippingRates, setShippingRates] = useState<ShippingRateOption[]>([]);
  const [selectedRateIdx, setSelectedRateIdx] = useState(0);
  const [estimatedCodFee, setEstimatedCodFee] = useState(0);
  const [loadingRates, setLoadingRates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  function readReferralCode(): string | undefined {
    if (typeof window === "undefined") return undefined;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref")?.trim().toUpperCase();
    if (ref) {
      try {
        sessionStorage.setItem(`hk_ref_${store.slug}`, ref);
      } catch {
        // ignore storage error
      }
      return ref;
    }
    try {
      return sessionStorage.getItem(`hk_ref_${store.slug}`) || undefined;
    } catch {
      return undefined;
    }
  }

  async function handleValidateStoreCoupon() {
    const code = couponCodeInput.trim().toUpperCase();
    setCouponFeedback(null);
    if (!code) {
      setAppliedCoupon(null);
      return;
    }
    setCheckingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          code,
          subtotal: cartSubtotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponFeedback(data.error || "Kode kupon tidak valid");
      } else {
        setAppliedCoupon({
          code: data.code,
          discountAmount: data.discountAmount,
        });
        setCouponFeedback(`Kupon ${data.code} berhasil diterapkan!`);
      }
    } catch {
      setCouponFeedback("Gagal memvalidasi kupon");
    } finally {
      setCheckingCoupon(false);
    }
  }
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  const storageKey = `hk_cart_${store.slug}`;

  const rawCartJson = useSyncExternalStore(
    useCallback((onStoreChange: () => void) => {
      const handler = () => onStoreChange();
      window.addEventListener("storage", handler);
      window.addEventListener("hk-cart-change", handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener("hk-cart-change", handler);
      };
    }, []),
    () => {
      try {
        return localStorage.getItem(storageKey) ?? "[]";
      } catch {
        return "[]";
      }
    },
    () => "[]"
  );

  const cart = useMemo<CartItem[]>(() => {
    try {
      const parsed = JSON.parse(rawCartJson) as {
        productId: string;
        quantity: number;
      }[];
      const hydrated: CartItem[] = [];
      for (const entry of parsed) {
        const prod = store.products.find((p) => p.id === entry.productId);
        if (prod && prod.stock > 0 && entry.quantity > 0) {
          hydrated.push({
            product: prod,
            quantity: Math.min(entry.quantity, prod.stock),
          });
        }
      }
      return hydrated;
    } catch {
      return [];
    }
  }, [rawCartJson, store.products]);

  const setCart = useCallback(
    (updater: CartItem[] | ((prev: CartItem[]) => CartItem[])) => {
      const next = typeof updater === "function" ? updater(cart) : updater;
      try {
        const minimal = next.map((c) => ({
          productId: c.product.id,
          quantity: c.quantity,
        }));
        localStorage.setItem(storageKey, JSON.stringify(minimal));
        window.dispatchEvent(new Event("hk-cart-change"));
      } catch {
        // ignore storage errors
      }
    },
    [cart, storageKey]
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(store.products.map((p) => p.category)));
    return ["Semua", ...cats];
  }, [store.products]);

  const filteredProducts = useMemo(() => {
    return store.products.filter((p) => {
      const matchesCat =
        selectedCategory === "Semua" || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [store.products, selectedCategory, searchQuery]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const cartWeightGrams = cart.reduce(
    (sum, item) => sum + (item.product.weightGrams ?? 250) * item.quantity,
    0
  );
  const selectedShippingRate = shippingRates[selectedRateIdx] ?? null;
  const activeShippingCost = selectedShippingRate?.cost ?? 0;
  const activeCouponDiscount = appliedCoupon
    ? Math.min(cartSubtotal, appliedCoupon.discountAmount)
    : 0;
  const activeCodFee = paymentMethod === "COD" ? estimatedCodFee : 0;
  const checkoutGrandTotal =
    Math.max(0, cartSubtotal - activeCouponDiscount) +
    activeShippingCost +
    activeCodFee;

  async function handleCheckStoreShippingRates() {
    if (destinationCity.trim().length < 2) return;
    setLoadingRates(true);
    try {
      const res = await fetch("/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          destinationCity: destinationCity.trim(),
          weightGrams: Math.max(250, cartWeightGrams),
          subtotalAmount: Math.max(0, cartSubtotal - activeCouponDiscount),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setShippingRates(data.rates ?? []);
        setSelectedRateIdx(0);
        setEstimatedCodFee(data.codFee ?? 0);
      }
    } finally {
      setLoadingRates(false);
    }
  }

  function addToCart(product: StorefrontProduct) {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id
            ? { ...c, quantity: Math.min(c.quantity + 1, product.stock) }
            : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== productId) return c;
          const next = Math.min(c.quantity + delta, c.product.stock);
          return { ...c, quantity: next };
        })
        .filter((c) => c.quantity > 0)
    );
  }

  function handleShareStore() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          customerName,
          customerEmail,
          customerPhone,
          destinationCity: destinationCity.trim() || undefined,
          shippingAddress,
          notes,
          courier: selectedShippingRate?.courier,
          shippingService: selectedShippingRate?.service,
          shippingCost: activeShippingCost,
          codFee: activeCodFee,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          referralCode: readReferralCode(),
          items: cart.map((c) => ({
            productId: c.product.id,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }
      setCreatedOrder({
        ...data.order,
        assignedCs: data.assignedCs ?? null,
      });
      setCart([]);
      setDrawerStep("receipt");
      router.refresh();
    } catch {
      setCheckoutError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const isMobileBio = store.layoutStyle === "LINK_BIO_MOBILE";
  const theme = store.themeColor || "#F07418";

  const whatsappConfirmUrl = useMemo(() => {
    const targetWa =
      createdOrder?.assignedCs?.whatsappNumber || store.whatsappNumber;
    if (!targetWa || !createdOrder) return null;
    const digits = targetWa.replace(/[^0-9]/g, "");
    const lines = [
      `Halo *${store.name}*, saya baru saja membuat pesanan:`,
      `No. Order: *${createdOrder.orderCode}*`,
      `Nama: ${createdOrder.customerName}`,
      `Pembayaran: ${createdOrder.paymentMethod}`,
      `Total: *${formatRupiah(createdOrder.totalAmount)}*`,
      "",
      "Detail produk:",
      ...createdOrder.items.map(
        (i) => `- ${i.product.name} (${i.quantity}x)`
      ),
    ];
    return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [store.whatsappNumber, store.name, createdOrder]);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: isMobileBio ? "#F8FAFC" : "#FFFFFF",
      }}
    >
      {/* Top Minimal Platform Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30">
        <div
          className={`mx-auto px-4 h-14 flex items-center justify-between ${
            isMobileBio ? "max-w-[480px]" : "max-w-6xl"
          }`}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{platformName}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareStore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? "Link Disalin!" : "Bagikan"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerStep(cart.length === 0 && createdOrder ? "receipt" : "cart");
                setCartOpen(true);
              }}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: theme }}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Keranjang</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] rounded-full bg-white text-slate-900 font-extrabold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Storefront Shell */}
      <main className="flex-1 py-4 sm:py-6">
        <div
          className={`mx-auto ${
            isMobileBio
              ? "max-w-[480px] bg-white sm:rounded-[2rem] sm:shadow-xl sm:border sm:border-slate-200/80 overflow-hidden"
              : "max-w-6xl px-4 sm:px-6"
          }`}
        >
          {/* Banner + Avatar Profile */}
          <div
            className={
              isMobileBio
                ? ""
                : "bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs mb-6"
            }
          >
            <div className="h-36 sm:h-48 bg-slate-200 relative">
              {store.bannerUrl ? (
                <img
                  src={store.bannerUrl}
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(135deg, ${theme} 0%, #1E293B 100%)`,
                  }}
                />
              )}
            </div>

            <div className="px-5 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 relative z-10">
                <div className="flex items-end gap-3.5">
                  <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-lg border border-slate-100 shrink-0 overflow-hidden">
                    {store.logoUrl ? (
                      <img
                        src={store.logoUrl}
                        alt={store.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div
                        className="w-full h-full rounded-xl flex items-center justify-center text-white text-2xl font-extrabold"
                        style={{ backgroundColor: theme }}
                      >
                        {store.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                {store.whatsappNumber && (
                  <a
                    href={`https://wa.me/${store.whatsappNumber.replace(
                      /[^0-9]/g,
                      ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors self-start sm:self-end"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat Penjual</span>
                  </a>
                )}
              </div>

              <div className="mt-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {store.name}
                  </h1>
                  {store.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-600 text-[11px] font-bold border border-sky-200">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>Terverifikasi</span>
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-400 mt-0.5">
                  @{store.slug}
                </p>
                {store.bio && (
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {store.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Search & Category Filter */}
          <div className={isMobileBio ? "px-5 pb-4 space-y-3" : "mb-6 space-y-4"}>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk di toko ini..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-100/80 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? "text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                    style={active ? { backgroundColor: theme } : undefined}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Catalog */}
          <div className={isMobileBio ? "px-5 pb-8" : "pb-12"}>
            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 p-10 text-center">
                <Package className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-600">
                  Belum ada produk yang cocok.
                </p>
              </div>
            ) : (
              <div
                className={
                  isMobileBio
                    ? "grid grid-cols-1 gap-3.5"
                    : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
                }
              >
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`bg-white rounded-2xl border border-slate-200 hover:border-slate-300 overflow-hidden shadow-xs transition-all ${
                      isMobileBio
                        ? "flex items-center gap-3.5 p-3"
                        : "flex flex-col"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className={`relative bg-slate-100 overflow-hidden shrink-0 cursor-pointer ${
                        isMobileBio
                          ? "w-24 h-24 rounded-xl"
                          : "aspect-square w-full"
                      }`}
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <ShoppingBag className="w-8 h-8" />
                        </div>
                      )}
                      {product.badge && (
                        <span
                          className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white"
                          style={{ backgroundColor: theme }}
                        >
                          {product.badge}
                        </span>
                      )}
                    </button>

                    <div
                      className={`flex-1 min-w-0 ${
                        isMobileBio ? "" : "p-4 flex flex-col"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="text-left w-full cursor-pointer"
                      >
                        <div className="text-[11px] font-semibold text-slate-400 truncate">
                          {product.category}
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 mt-0.5">
                          {product.name}
                        </h3>
                      </button>

                      <div
                        className={`mt-2 flex items-center justify-between gap-2 ${
                          isMobileBio ? "" : "pt-2 mt-auto"
                        }`}
                      >
                        <div>
                          <div
                            className="text-sm sm:text-base font-extrabold"
                            style={{ color: theme }}
                          >
                            {formatRupiah(product.price)}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {product.stock > 0
                              ? `Stok: ${product.stock}`
                              : "Habis"}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => {
                            addToCart(product);
                            setDrawerStep("cart");
                            setCartOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold text-white shadow-xs disabled:opacity-40 cursor-pointer shrink-0"
                          style={{ backgroundColor: theme }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Beli</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Sticky Bottom Cart Bar (when cart has items) */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 inset-x-0 z-30 px-4 pointer-events-none">
          <div
            className={`mx-auto pointer-events-auto ${
              isMobileBio ? "max-w-[460px]" : "max-w-xl"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setDrawerStep("cart");
                setCartOpen(true);
              }}
              className="w-full py-3.5 px-5 rounded-full text-white shadow-2xl flex items-center justify-between font-bold text-sm cursor-pointer"
              style={{ backgroundColor: theme }}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="w-4 h-4" />
                <span>{cartCount} Item di Keranjang</span>
              </div>
              <span>{formatRupiah(cartSubtotal)} &rarr;</span>
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-5 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
        Etalase resmi didukung oleh{" "}
        <Link href="/" className="font-bold text-slate-600 hover:underline">
          {platformName}
        </Link>
      </footer>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl">
            <div className="aspect-square bg-slate-100 relative max-h-72 w-full">
              {activeProduct.imageUrl ? (
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">
                  <ShoppingBag className="w-12 h-12" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {activeProduct.category}
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {activeProduct.name}
              </h2>
              <div
                className="text-xl font-extrabold"
                style={{ color: theme }}
              >
                {formatRupiah(activeProduct.price)}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeProduct.description ||
                  "Produk berkualitas pilihan langsung dari toko resmi."}
              </p>
              <div className="pt-3 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500">
                  Stok tersedia: {activeProduct.stock}
                </span>
                <button
                  type="button"
                  disabled={activeProduct.stock <= 0}
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                    setDrawerStep("cart");
                    setCartOpen(true);
                  }}
                  className="px-6 py-3 rounded-full text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
                  style={{ backgroundColor: theme }}
                >
                  + Tambah ke Keranjang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                {drawerStep === "cart"
                  ? "Keranjang Belanja"
                  : drawerStep === "checkout"
                  ? "Data Pengiriman & Pembayaran"
                  : "Pesanan Berhasil Dibuat"}
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {drawerStep === "cart" && (
                <>
                  {cart.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
                      <p className="text-sm font-semibold text-slate-500">
                        Keranjang belanja Anda masih kosong.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-3 p-3 rounded-2xl border border-slate-100 bg-slate-50/70"
                        >
                          <div className="w-16 h-16 rounded-xl bg-slate-200 overflow-hidden shrink-0">
                            {item.product.imageUrl ? (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <ShoppingBag className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {item.product.name}
                            </h4>
                            <div
                              className="text-xs font-extrabold mt-0.5"
                              style={{ color: theme }}
                            >
                              {formatRupiah(item.product.price)}
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-2 py-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, -1)
                                  }
                                  className="p-1 text-slate-600 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-bold w-5 text-center">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, 1)
                                  }
                                  className="p-1 text-slate-600 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    -item.quantity
                                  )
                                }
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {drawerStep === "checkout" && (
                <form
                  id="checkout-form"
                  onSubmit={handleCheckout}
                  className="space-y-4"
                >
                  {checkoutError && (
                    <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                      {checkoutError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Penerima *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@anda.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        No. WhatsApp *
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

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Kota / Kecamatan Tujuan &amp; Cek Ongkir (Asal: {store.originCity || "Bogor"})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={destinationCity}
                        onChange={(e) => setDestinationCity(e.target.value)}
                        placeholder="Contoh: Bandung / Jakarta Selatan"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        type="button"
                        disabled={loadingRates}
                        onClick={() => void handleCheckStoreShippingRates()}
                        className="px-3.5 py-2.5 rounded-xl bg-[#102850] text-white text-xs font-extrabold cursor-pointer shrink-0 disabled:opacity-60"
                      >
                        {loadingRates ? "..." : "Cek Ongkir"}
                      </button>
                    </div>
                    {shippingRates.length > 0 && (
                      <div className="grid grid-cols-1 gap-1.5 pt-1">
                        {shippingRates.map((r, idx) => (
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
                            <div className="text-[10px] text-slate-500">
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
                      rows={3}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Nama jalan, nomor rumah, kecamatan, kota..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Catatan Pesanan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: varian rasa, jam kirim, dll."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Metode Pembayaran *
                    </label>
                    <div
                      className={`grid gap-2 ${
                        availablePaymentOptions.length === 1
                          ? "grid-cols-1"
                          : availablePaymentOptions.length === 2
                          ? "grid-cols-2"
                          : "grid-cols-3"
                      }`}
                    >
                      {availablePaymentOptions.map((pm) => {
                        const Icon = pm.icon;
                        const active = paymentMethod === pm.id;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id)}
                            className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                              active
                                ? "border-[#102850] bg-[#102850] text-white"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-xs font-bold">{pm.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {paymentMethod === "QRIS" && store.qrisImageUrl && (
                      <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                        <div className="text-[11px] font-bold text-slate-600">
                          Scan QRIS {store.name}
                        </div>
                        <img
                          src={store.qrisImageUrl}
                          alt={`QRIS ${store.name}`}
                          className="w-40 h-40 object-contain mx-auto bg-white p-1.5 rounded-xl border border-slate-100"
                        />
                      </div>
                    )}

                    {paymentMethod === "TRANSFER" &&
                      store.bankInfo?.accountNumber && (
                        <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                          <div className="font-extrabold text-slate-800">
                            {store.bankInfo.bankName || "Transfer Bank"}
                          </div>
                          <div className="font-mono font-bold text-[#102850]">
                            {store.bankInfo.accountNumber}
                          </div>
                          {store.bankInfo.accountHolder && (
                            <div className="text-slate-600">
                              a.n. {store.bankInfo.accountHolder}
                            </div>
                          )}
                        </div>
                      )}

                    {paymentMethod === "COD" && store.codConfig && (
                      <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-0.5">
                        <div className="font-bold text-slate-900">
                          Bayar di Tempat (COD)
                        </div>
                        {store.codConfig.maxRadiusKm ? (
                          <div>Maks. jarak: {store.codConfig.maxRadiusKm} km</div>
                        ) : null}
                        {store.codConfig.flatFee ? (
                          <div>
                            Ongkir COD: {formatRupiah(store.codConfig.flatFee)}
                          </div>
                        ) : null}
                        {store.codConfig.notes && (
                          <div className="text-slate-500">
                            {store.codConfig.notes}
                          </div>
                        )}
                      </div>
                    )}
                    {/* Coupon Code Input */}
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Kode Kupon Promo (Opsional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCodeInput}
                          onChange={(e) =>
                            setCouponCodeInput(e.target.value.toUpperCase())
                          }
                          placeholder="Masukkan kode kupon..."
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase"
                        />
                        <button
                          type="button"
                          disabled={checkingCoupon}
                          onClick={handleValidateStoreCoupon}
                          className="px-3.5 py-2 rounded-xl bg-[#102850] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                        >
                          {checkingCoupon ? "..." : "Pakai"}
                        </button>
                      </div>
                      {couponFeedback && (
                        <p
                          className={`text-[11px] font-bold ${
                            appliedCoupon ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {couponFeedback}
                        </p>
                      )}
                    </div>
                  </div>
                </form>
              )}

              {drawerStep === "receipt" && createdOrder && (
                <div className="space-y-5 text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Kode Invoice Pesanan
                    </p>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      {createdOrder.orderCode}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Terima kasih,{" "}
                      <span className="font-bold">
                        {createdOrder.customerName}
                      </span>
                      ! Pesanan Anda telah dicatat.
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 border border-slate-100">
                    {createdOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between text-xs text-slate-700"
                      >
                        <span>
                          {item.product.name} ({item.quantity}x)
                        </span>
                        <span className="font-bold">
                          {formatRupiah(item.priceAtPurchase * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
                      <span>Total ({createdOrder.paymentMethod})</span>
                      <span style={{ color: theme }}>
                        {formatRupiah(createdOrder.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {createdOrder.paymentUrl && (
                    <a
                      href={createdOrder.paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-5 rounded-full bg-[#F07418] hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Bayar Sekarang (Online Gateway)</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {whatsappConfirmUrl && (
                    <a
                      href={whatsappConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        Konfirmasi ke{" "}
                        {createdOrder.assignedCs?.name
                          ? `CS ${createdOrder.assignedCs.name}`
                          : "WhatsApp Toko"}
                      </span>
                    </a>
                  )}

                  <Link
                    href={`/lacak?code=${encodeURIComponent(createdOrder.orderCode)}`}
                    target="_blank"
                    className="w-full py-3 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#102850] font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <Truck className="w-4 h-4 text-[#F07418]" />
                    <span>Lacak Status &amp; Resi Pesanan</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            {drawerStep === "cart" && cart.length > 0 && (
              <div className="p-5 border-t border-slate-100 space-y-3 bg-white">
                <div className="flex justify-between text-sm font-extrabold">
                  <span className="text-slate-600">Subtotal</span>
                  <span style={{ color: theme }}>
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerStep("checkout")}
                  className="w-full py-3.5 rounded-full text-white font-bold text-sm shadow-lg cursor-pointer"
                  style={{ backgroundColor: theme }}
                >
                  Lanjut ke Pembayaran &rarr;
                </button>
              </div>
            )}

            {drawerStep === "checkout" && (
              <div className="p-5 border-t border-slate-100 space-y-2 bg-white">
                {activeCouponDiscount > 0 && (
                  <div className="flex justify-between text-xs font-bold text-emerald-700">
                    <span>Diskon Kupon ({appliedCoupon?.code})</span>
                    <span>-{formatRupiah(activeCouponDiscount)}</span>
                  </div>
                )}
                {activeShippingCost > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>
                      Ongkir ({selectedShippingRate?.courier}{" "}
                      {selectedShippingRate?.service})
                    </span>
                    <span>{formatRupiah(activeShippingCost)}</span>
                  </div>
                )}
                {activeCodFee > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Biaya Admin COD</span>
                    <span>{formatRupiah(activeCodFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold">
                  <span className="text-slate-600">Total Tagihan</span>
                  <span style={{ color: theme }}>
                    {formatRupiah(checkoutGrandTotal)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerStep("cart")}
                    className="px-4 py-3 rounded-full border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="flex-1 py-3 rounded-full text-white font-bold text-sm shadow-lg disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: theme }}
                  >
                    {submitting ? "Memproses Order..." : "Buat Pesanan"}
                  </button>
                </div>
              </div>
            )}

            {drawerStep === "receipt" && (
              <div className="p-5 border-t border-slate-100 bg-white">
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="w-full py-3 rounded-full border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Tutup & Lanjut Belanja
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
