export interface StoreCoupon {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotal: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export function extractCouponsFromThemeConfig(
  themeConfig: unknown
): StoreCoupon[] {
  if (!themeConfig || typeof themeConfig !== "object") return [];
  const raw = (themeConfig as Record<string, unknown>).coupons;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c): c is StoreCoupon => Boolean(c && typeof c === "object" && "code" in c))
    .map((c) => ({
      id: String(c.id || c.code),
      code: String(c.code).trim().toUpperCase(),
      type: c.type === "FIXED" ? "FIXED" : "PERCENT",
      value: Math.max(0, Number(c.value) || 0),
      minSubtotal: Math.max(0, Number(c.minSubtotal) || 0),
      maxUses:
        c.maxUses !== null && c.maxUses !== undefined && Number(c.maxUses) > 0
          ? Number(c.maxUses)
          : null,
      usedCount: Math.max(0, Number(c.usedCount) || 0),
      isActive: Boolean(c.isActive),
      createdAt: String(c.createdAt || new Date().toISOString()),
    }));
}

export function evaluateStoreCoupon(params: {
  coupons: StoreCoupon[];
  code: string;
  subtotal: number;
}): { valid: true; coupon: StoreCoupon; discountAmount: number } | { valid: false; reason: string } {
  const normalized = params.code.trim().toUpperCase();
  const coupon = params.coupons.find(
    (c) => c.code === normalized && c.isActive
  );
  if (!coupon) {
    return { valid: false, reason: "Kode kupon tidak ditemukan atau tidak aktif" };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, reason: "Kuota penggunaan kupon sudah habis" };
  }
  if (params.subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      reason: `Minimal belanja Rp ${coupon.minSubtotal.toLocaleString("id-ID")} untuk kupon ini`,
    };
  }

  const rawDiscount =
    coupon.type === "PERCENT"
      ? Math.round((params.subtotal * Math.min(100, coupon.value)) / 100)
      : coupon.value;
  const discountAmount = Math.max(0, Math.min(params.subtotal, rawDiscount));

  return { valid: true, coupon, discountAmount };
}

