export type PlanSlug = "personal" | "business" | "enterprise";

export interface PlanFeatureItem {
  text: string;
  boldPrefix?: string;
  included: boolean;
}

export interface SubscriptionPlanDef {
  slug: PlanSlug;
  name: string;
  displayName: string;
  monthlyPrice: number;
  monthlyCompareAt: number;
  yearlyNormalPrice: number;
  yearlyPromoPrice: number;
  monthlyDisplay: string;
  yearlyMonthlyEquivalent: string;
  highlighted: boolean;
  features: PlanFeatureItem[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanDef[] = [
  {
    slug: "personal",
    name: "PERSONAL",
    displayName: "Personal",
    monthlyPrice: 149000,
    monthlyCompareAt: 199000,
    yearlyNormalPrice: 1788000,
    yearlyPromoPrice: 1490000,
    monthlyDisplay: "149",
    yearlyMonthlyEquivalent: "124",
    highlighted: false,
    features: [
      { boldPrefix: "Akses ke Fitur", text: " Otomasi WA & HilsaChat", included: true },
      { boldPrefix: "FREE", text: " Updates & Support", included: true },
      { boldPrefix: "50", text: " Produk", included: true },
      { boldPrefix: "5.000", text: " Quota Order / Bulan", included: true },
      { boldPrefix: "5", text: " Team Member & Kasir POS", included: true },
      { text: "Checkout Page & Kasir Offline-First", included: true },
      { text: "Landing Page Builder", included: true },
      { text: "COD Menggunakan J&T, JNE, SAP, Ninja, & ID Express", included: true },
      { boldPrefix: "3%", text: " Transaction Fee (E-payment)", included: true },
      { text: "Reseller System", included: false },
      { text: "Store Builder", included: false },
      { text: "Menghilangkan Logo hilsakarya.id", included: false },
    ],
  },
  {
    slug: "business",
    name: "BUSINESS",
    displayName: "Business",
    monthlyPrice: 249000,
    monthlyCompareAt: 299000,
    yearlyNormalPrice: 2988000,
    yearlyPromoPrice: 2490000,
    monthlyDisplay: "249",
    yearlyMonthlyEquivalent: "207",
    highlighted: true,
    features: [
      { boldPrefix: "Akses ke Fitur", text: " Otomasi WA & HilsaChat", included: true },
      { boldPrefix: "FREE", text: " Updates & Support", included: true },
      { boldPrefix: "Unlimited", text: " Produk", included: true },
      { boldPrefix: "25.000", text: " Quota Order / Bulan", included: true },
      { boldPrefix: "25", text: " Team Member & Multi-Kasir", included: true },
      { boldPrefix: "1000", text: " Reseller", included: true },
      { text: "Checkout Page & Kasir Offline-First", included: true },
      { text: "Landing Page Builder", included: true },
      { text: "Store Builder & Custom Domain", included: true },
      { text: "COD Menggunakan J&T, JNE, SAP, Ninja, & ID Express", included: true },
      { boldPrefix: "2%", text: " Transaction Fee (E-payment)", included: true },
      { text: "Menghilangkan Logo hilsakarya.id", included: true },
    ],
  },
  {
    slug: "enterprise",
    name: "ENTERPRISE",
    displayName: "Enterprise",
    monthlyPrice: 499000,
    monthlyCompareAt: 599000,
    yearlyNormalPrice: 5988000,
    yearlyPromoPrice: 4990000,
    monthlyDisplay: "499",
    yearlyMonthlyEquivalent: "415",
    highlighted: false,
    features: [
      { boldPrefix: "Akses ke Fitur", text: " Otomasi WA & HilsaChat", included: true },
      { boldPrefix: "FREE", text: " Updates & Support", included: true },
      { boldPrefix: "Unlimited", text: " Produk", included: true },
      { boldPrefix: "200.000", text: " Quota Order / Bulan", included: true },
      { boldPrefix: "100", text: " Team Member & Multi-Cabang", included: true },
      { boldPrefix: "Unlimited", text: " Reseller", included: true },
      { text: "Checkout Page & Kasir Offline-First", included: true },
      { text: "Landing Page Builder", included: true },
      { text: "Store Builder & Custom Domain", included: true },
      { text: "COD Menggunakan J&T, JNE, SAP, Ninja, & ID Express", included: true },
      { boldPrefix: "1%", text: " Transaction Fee (E-payment)", included: true },
      { text: "Menghilangkan Logo hilsakarya.id", included: true },
    ],
  },
];

export function getPlanBySlug(slug?: string | null): SubscriptionPlanDef {
  const normalized = (slug || "personal").toLowerCase();
  return (
    SUBSCRIPTION_PLANS.find((p) => p.slug === normalized) ??
    SUBSCRIPTION_PLANS[0]
  );
}

