"use client";

import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Banknote,
  Camera,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  cacheStoreProducts,
  offlineDb,
  queueOfflineOrder,
  syncAllPosData,
  type LocalReceipt,
  type OfflineProduct,
} from "@/lib/offline-db";
import { PosGateContext } from "@/components/pos/PosLockGate";
import { formatDateTimeID, formatRupiah, generateOrderCode } from "@/lib/format";

function formatThousandInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
}

function parseThousandInput(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

interface CartLine {
  product: OfflineProduct;
  quantity: number;
}

interface PosRegisterClientProps {
  store: {
    id: string;
    name: string;
    whatsappNumber: string | null;
    qrisImageUrl?: string | null;
  };
  initialProducts: Omit<OfflineProduct, "updatedAt">[];
  activeShiftId: string | null;
}

export default function PosRegisterClient({
  store: propStore,
  initialProducts,
  activeShiftId,
}: PosRegisterClientProps) {
  const gate = useContext(PosGateContext);
  const effectiveStoreId = gate.store?.storeId || propStore.id;
  const effectiveStoreName = gate.store?.storeName || propStore.name;
  const effectiveQrisUrl = gate.store?.qrisImageUrl ?? propStore.qrisImageUrl ?? null;

  const [products, setProducts] = useState<OfflineProduct[]>(() =>
    initialProducts.map((p) => ({ ...p, updatedAt: Date.now() }))
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<
    "CASH" | "QRIS" | "TRANSFER"
  >("CASH");
  const [cashInput, setCashInput] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<LocalReceipt | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [stockNotice, setStockNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barcodeBufferRef = useRef("");
  const lastKeyTimeRef = useRef(0);

  // Cache server products into IndexedDB on mount; fallback to IndexedDB if offline or newly paired
  useEffect(() => {
    if (!effectiveStoreId) return;
    async function hydrateCatalog() {
      if (navigator.onLine && initialProducts.length > 0) {
        await cacheStoreProducts(effectiveStoreId, initialProducts);
      }
      const cached = await offlineDb.products
        .where("storeId")
        .equals(effectiveStoreId)
        .toArray();
      if (cached.length > 0) {
        setProducts(cached);
      }
    }
    hydrateCatalog().catch(() => undefined);
  }, [effectiveStoreId, initialProducts]);

  // Global USB/Bluetooth Keyboard Barcode Scanner Listener
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (isInput) return;

      const now = Date.now();
      if (now - lastKeyTimeRef.current > 120) {
        barcodeBufferRef.current = "";
      }
      lastKeyTimeRef.current = now;

      if (e.key === "Enter" && barcodeBufferRef.current.length >= 4) {
        const code = barcodeBufferRef.current.trim();
        barcodeBufferRef.current = "";
        const found = products.find(
          (p) =>
            p.barcode?.toLowerCase() === code.toLowerCase() ||
            p.sku?.toLowerCase() === code.toLowerCase()
        );
        if (found) {
          addToCart(found);
        }
        return;
      }

      if (e.key.length === 1) {
        barcodeBufferRef.current += e.key;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [products]);

  // Camera BarcodeDetector Scanner
  useEffect(() => {
    if (!scannerOpen) return;
    let stream: MediaStream | null = null;
    let rafId = 0;
    let stopped = false;

    async function startCamera() {
      setScanError(null);
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const BarcodeDetectorCtor = (
          window as unknown as {
            BarcodeDetector?: new (opts?: { formats?: string[] }) => {
              detect: (
                src: HTMLVideoElement
              ) => Promise<{ rawValue?: string }[]>;
            };
          }
        ).BarcodeDetector;

        if (!BarcodeDetectorCtor) {
          setScanError(
            "Browser ini belum mendukung BarcodeDetector kamera. Gunakan input pencarian atau scanner USB."
          );
          return;
        }

        const detector = new BarcodeDetectorCtor({
          formats: ["ean_13", "ean_8", "code_128", "qr_code"],
        });

        const scanLoop = async () => {
          if (stopped || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes[0]?.rawValue;
            if (raw) {
              const found = products.find(
                (p) =>
                  p.barcode?.toLowerCase() === raw.toLowerCase() ||
                  p.sku?.toLowerCase() === raw.toLowerCase()
              );
              if (found) {
                addToCart(found);
                setScannerOpen(false);
                return;
              }
            }
          } catch {
            // ignore frame detection errors
          }
          rafId = requestAnimationFrame(scanLoop);
        };
        rafId = requestAnimationFrame(scanLoop);
      } catch {
        setScanError("Tidak dapat mengakses kamera perangkat.");
      }
    }

    startCamera();
    return () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scannerOpen, products]);

  const categories = useMemo(() => {
    return ["Semua", ...Array.from(new Set(products.map((p) => p.category)))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = category === "Semua" || p.category === category;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.barcode ?? "").toLowerCase().includes(q) ||
        (p.sku ?? "").toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [products, category, search]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of cart) {
      map.set(line.product.id, line.quantity);
    }
    return map;
  }, [cart]);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const cashReceivedNum = parseThousandInput(cashInput);
  const changeAmount =
    paymentMethod === "CASH" ? Math.max(0, cashReceivedNum - totalAmount) : 0;

  function addToCart(product: OfflineProduct) {
    if (product.stock <= 0) {
      setStockNotice(`Stok "${product.name}" sedang habis.`);
      setTimeout(() => setStockNotice(null), 2500);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setStockNotice(
            `Maksimal stok tersedia untuk "${product.name}" adalah ${product.stock}.`
          );
          setTimeout(() => setStockNotice(null), 2500);
          return prev;
        }
        return prev.map((c) =>
          c.product.id === product.id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== productId) return c;
          const nextQty = c.quantity + delta;
          if (delta > 0 && nextQty > c.product.stock) {
            setStockNotice(
              `Maksimal stok tersedia untuk "${c.product.name}" adalah ${c.product.stock}.`
            );
            setTimeout(() => setStockNotice(null), 2500);
            return c;
          }
          return { ...c, quantity: nextQty };
        })
        .filter((c) => c.quantity > 0)
    );
  }

  async function handleCheckout() {
    if (cart.length === 0 || processing || !effectiveStoreId) return;
    if (paymentMethod === "CASH" && cashReceivedNum < totalAmount) {
      return;
    }

    setProcessing(true);
    setQrisModalOpen(false);
    try {
      const offlineId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `pos_${crypto.randomUUID()}`
          : `pos_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const orderCode = generateOrderCode();
      const createdAt = new Date().toISOString();

      const items = cart.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        quantity: c.quantity,
        priceAtPurchase: c.product.price,
      }));

      await queueOfflineOrder(
        {
          offlineId,
          orderCode,
          storeId: effectiveStoreId,
          items,
          totalAmount,
          paymentMethod,
          cashReceived: paymentMethod === "CASH" ? cashReceivedNum : null,
          changeAmount: paymentMethod === "CASH" ? changeAmount : null,
          customerName: customerName.trim() || "Pelanggan Kasir",
          customerPhone: null,
          notes: null,
          shiftId: gate.activeShift?.serverShiftId ?? activeShiftId,
          localShiftId: gate.activeShift?.localShiftId ?? null,
          cashierId: gate.session?.cashierId ?? null,
          createdAt,
        },
        effectiveStoreName,
        gate.session?.cashierName
      );

      // Update UI stock immediately from IndexedDB
      const updatedCached = await offlineDb.products
        .where("storeId")
        .equals(effectiveStoreId)
        .toArray();
      setProducts(updatedCached);

      let synced = false;
      if (navigator.onLine) {
        const res = await syncAllPosData(effectiveStoreId);
        synced = res.syncedCount > 0;
      }

      setReceipt({
        offlineId,
        orderCode,
        storeId: effectiveStoreId,
        storeName: effectiveStoreName,
        cashierName: gate.session?.cashierName,
        items,
        totalAmount,
        paymentMethod,
        cashReceived: paymentMethod === "CASH" ? cashReceivedNum : null,
        changeAmount: paymentMethod === "CASH" ? changeAmount : null,
        customerName: customerName.trim() || "Pelanggan Kasir",
        createdAt,
        synced,
      });

      setCart([]);
      setCashInput("");
      setCustomerName("");
    } finally {
      setProcessing(false);
    }
  }

  const whatsappReceiptUrl = useMemo(() => {
    if (!receipt) return null;
    const lines = [
      `*STRUK ${receipt.storeName}*`,
      `No: ${receipt.orderCode}`,
      `Tanggal: ${formatDateTimeID(receipt.createdAt)}`,
      "",
      ...receipt.items.map(
        (i) =>
          `${i.name} (${i.quantity}x) = ${formatRupiah(
            i.priceAtPurchase * i.quantity
          )}`
      ),
      "",
      `Total: *${formatRupiah(receipt.totalAmount)}*`,
      `Metode: ${receipt.paymentMethod}`,
      ...(receipt.paymentMethod === "CASH" && receipt.cashReceived !== null
        ? [
            `Tunai: ${formatRupiah(receipt.cashReceived)}`,
            `Kembali: ${formatRupiah(receipt.changeAmount ?? 0)}`,
          ]
        : []),
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [receipt]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: Catalog & Barcode Search */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4 print:hidden">
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredProducts.length === 1) {
                  addToCart(filteredProducts[0]);
                  setSearch("");
                }
              }}
              placeholder="Cari nama produk, SKU, atau scan barcode..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:outline-none focus:border-[#F07418]"
            />
          </div>

          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#102850] text-white text-xs font-bold hover:opacity-95 cursor-pointer shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>Scan Kamera</span>
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? "bg-[#F07418] text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {stockNotice && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-bold text-amber-800">
            {stockNotice}
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map((product) => {
            const qtyInCart = cartQtyMap.get(product.id) ?? 0;
            const outOfStock = product.stock <= 0;
            const atLimit = qtyInCart >= product.stock && product.stock > 0;
            return (
              <button
                key={product.id}
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product)}
                className={`bg-white rounded-2xl border p-2.5 text-left shadow-xs transition-all flex flex-col relative ${
                  outOfStock
                    ? "opacity-55 border-slate-200 cursor-not-allowed"
                    : qtyInCart > 0
                    ? "border-[#F07418] ring-2 ring-[#F07418]/20 hover:shadow-md cursor-pointer active:scale-[0.98]"
                    : "border-slate-200 hover:border-[#F07418] hover:shadow-md cursor-pointer active:scale-[0.98]"
                }`}
              >
                <div className="aspect-square w-full rounded-xl bg-slate-100 overflow-hidden mb-2 relative">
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
                  {qtyInCart > 0 && (
                    <span className="absolute top-1.5 left-1.5 px-2.5 py-0.5 rounded-full bg-[#F07418] text-white text-[10px] font-extrabold shadow-sm">
                      {qtyInCart}x di Keranjang
                    </span>
                  )}
                  <span
                    className={`absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full text-white text-[10px] font-bold ${
                      outOfStock
                        ? "bg-red-600"
                        : atLimit
                        ? "bg-amber-600"
                        : "bg-slate-900/75"
                    }`}
                  >
                    {outOfStock ? "Stok Habis" : `Stok: ${product.stock}`}
                  </span>
                </div>

                <div className="text-[11px] font-semibold text-slate-500 truncate">
                  {product.sku || product.category}
                  {product.rackLocation ? ` · ${product.rackLocation}` : ""}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2 mt-0.5 flex-1">
                  {product.name}
                </div>
                <div className="mt-1.5 text-sm font-extrabold text-[#F07418]">
                  {formatRupiah(product.price)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Register Cart & Cash Calculator */}
      <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4 sticky top-20 print:hidden">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-slate-900">
            Keranjang Kasir
          </h2>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
            >
              Kosongkan
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="py-10 text-center text-xs font-semibold text-slate-500">
            Pilih produk atau scan barcode untuk memulai transaksi.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {cart.map((line) => (
              <div
                key={line.product.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-slate-900 truncate">
                    {line.product.name}
                  </div>
                  <div className="text-xs font-bold text-[#F07418]">
                    {formatRupiah(line.product.price * line.quantity)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(line.product.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-extrabold w-5 text-center">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(line.product.id, 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(line.product.id, -line.quantity)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama pelanggan (opsional)"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          />

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "CASH", label: "Tunai", icon: Banknote },
                { id: "QRIS", label: "QRIS", icon: QrCode },
                { id: "TRANSFER", label: "Transfer", icon: CreditCard },
              ] as const
            ).map((pm) => {
              const Icon = pm.icon;
              const active = paymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    active
                      ? "border-[#102850] bg-[#102850] text-white"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{pm.label}</span>
                </button>
              );
            })}
          </div>

          {paymentMethod === "CASH" && totalAmount > 0 && (
            <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Uang Diterima</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cashInput}
                    onChange={(e) =>
                      setCashInput(formatThousandInput(e.target.value))
                    }
                    placeholder="0"
                    className="w-36 pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-right text-sm font-extrabold"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[totalAmount, 20000, 50000, 100000].map((amt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCashInput(amt.toLocaleString("id-ID"))}
                    className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:border-[#F07418] cursor-pointer"
                  >
                    {i === 0 ? "Uang Pas" : formatRupiah(amt)}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs font-extrabold pt-1 border-t border-slate-200">
                <span className="text-slate-600">Kembalian</span>
                <span className="text-emerald-600 text-sm">
                  {formatRupiah(changeAmount)}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === "QRIS" && totalAmount > 0 && (
            <button
              type="button"
              onClick={() => setQrisModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-[#102850] flex items-center justify-center gap-2 hover:bg-sky-100 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#F07418]" />
              <span>Tampilkan Kode QRIS Toko untuk Pelanggan</span>
            </button>
          )}

          <div className="flex items-center justify-between text-base font-extrabold pt-1">
            <span>Total</span>
            <span className="text-[#F07418] text-xl">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          <button
            type="button"
            disabled={
              cart.length === 0 ||
              processing ||
              (paymentMethod === "CASH" && cashReceivedNum < totalAmount)
            }
            onClick={() => {
              if (paymentMethod === "QRIS" && !qrisModalOpen) {
                setQrisModalOpen(true);
              } else {
                void handleCheckout();
              }
            }}
            className="w-full py-3.5 rounded-full bg-[#F07418] hover:opacity-95 text-white font-extrabold text-sm shadow-lg disabled:opacity-40 cursor-pointer"
          >
            {processing
              ? "Menyimpan..."
              : paymentMethod === "QRIS"
              ? "Tampilkan QRIS & Selesaikan"
              : "Bayar & Cetak Struk"}
          </button>
        </div>
      </div>

      {/* Modal QRIS Toko */}
      {qrisModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Pembayaran QRIS — {effectiveStoreName}
              </h3>
              <button
                type="button"
                onClick={() => setQrisModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col items-center justify-center">
              {effectiveQrisUrl ? (
                <img
                  src={effectiveQrisUrl}
                  alt="QRIS Toko"
                  className="w-56 h-56 object-contain rounded-xl bg-white p-2 border border-slate-100"
                />
              ) : (
                <div className="py-8 px-4 text-xs text-slate-600 space-y-2">
                  <QrCode className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-800">
                    Gambar QRIS Toko belum diunggah
                  </p>
                  <p>
                    Pemilik dapat menambahkan URL gambar QRIS di{" "}
                    <strong>Dashboard → Tampilan, Bayar &amp; Domain</strong>.
                  </p>
                </div>
              )}
              <div className="mt-3 text-xs text-slate-500">Total Pembayaran</div>
              <div className="text-2xl font-black text-[#F07418]">
                {formatRupiah(totalAmount)}
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={() => void handleCheckout()}
              className="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {processing
                ? "Menyimpan Transaksi..."
                : "Pembayaran QRIS Diterima — Cetak Struk"}
            </button>
          </div>
        </div>
      )}

      {/* Camera Scanner Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Scan Barcode Produk
              </h3>
              <button
                type="button"
                onClick={() => setScannerOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                muted
                playsInline
              />
            </div>
            {scanError && (
              <p className="text-xs font-semibold text-amber-700 bg-amber-50 p-3 rounded-xl">
                {scanError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Digital / Thermal Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 print:shadow-none print:rounded-none">
            <div className="text-center space-y-1">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto print:hidden" />
              <h3 className="text-lg font-extrabold text-slate-900">
                {receipt.storeName}
              </h3>
              <p className="text-xs font-bold text-slate-500">
                {receipt.orderCode} · {formatDateTimeID(receipt.createdAt)}
              </p>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold print:hidden ${
                  receipt.synced
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {receipt.synced
                  ? "Tersinkron ke Server"
                  : "Tersimpan Offline (Antre Sinkron)"}
              </span>
            </div>

            <div className="border-y border-dashed border-slate-300 py-3 space-y-1.5 text-xs">
              {receipt.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.name} ({item.quantity}x)
                  </span>
                  <span className="font-bold">
                    {formatRupiah(item.priceAtPurchase * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-sm font-extrabold">
                <span>Total ({receipt.paymentMethod})</span>
                <span>{formatRupiah(receipt.totalAmount)}</span>
              </div>
              {receipt.paymentMethod === "CASH" &&
                receipt.cashReceived !== null && (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>Tunai</span>
                      <span>{formatRupiah(receipt.cashReceived)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-600">
                      <span>Kembali</span>
                      <span>{formatRupiah(receipt.changeAmount ?? 0)}</span>
                    </div>
                  </>
                )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-4 rounded-full border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Struk</span>
              </button>
              {whatsappReceiptUrl && (
                <a
                  href={whatsappReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WA</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="w-full py-2.5 rounded-full bg-[#102850] text-white text-xs font-bold cursor-pointer print:hidden"
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

