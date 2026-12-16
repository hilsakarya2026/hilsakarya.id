export interface AbTestVariantSpec {
  headline: string;
  ctaText: string;
  badgeText: string;
  views: number;
  conversions: number;
  revenue: number;
}

export interface StoreAbTest {
  id: string;
  name: string;
  productId: string | null; // null = applies to all products
  trafficSplitA: number; // percentage 10-90 for Variant A; B = 100 - trafficSplitA
  isActive: boolean;
  variantA: AbTestVariantSpec;
  variantB: AbTestVariantSpec;
  createdAt: string;
}

export function extractAbTests(themeConfig: unknown): StoreAbTest[] {
  if (!themeConfig || typeof themeConfig !== "object") return [];
  const raw = (themeConfig as Record<string, unknown>).abTests;
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (t): t is StoreAbTest =>
      Boolean(t && typeof t === "object" && "id" in t && "variantA" in t && "variantB" in t)
  );
}

export function findActiveAbTestForProduct(
  tests: StoreAbTest[],
  productId: string
): StoreAbTest | null {
  const exact = tests.find((t) => t.isActive && t.productId === productId);
  if (exact) return exact;
  const globalTest = tests.find((t) => t.isActive && !t.productId);
  return globalTest ?? null;
}

