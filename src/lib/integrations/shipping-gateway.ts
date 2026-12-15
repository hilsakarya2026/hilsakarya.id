export type ShippingProvider = "MANUAL" | "RAJAONGKIR" | "BITESHIP";

export interface StoreShippingConfig {
  provider: ShippingProvider;
  enabled: boolean;
  couriers: string[];
  codFeePercent: number;
  defaultFlatShipping: number;
}

export const DEFAULT_SHIPPING_CONFIG: StoreShippingConfig = {
  provider: "MANUAL",
  enabled: true,
  couriers: ["JNE", "J&T Express", "SiCepat", "AnterAja", "Kurir Toko / COD"],
  codFeePercent: 3,
  defaultFlatShipping: 15000,
};

export function getShippingEnvStatus() {
  return {
    RAJAONGKIR: Boolean(process.env.RAJAONGKIR_API_KEY),
    BITESHIP: Boolean(process.env.BITESHIP_API_KEY),
  };
}

export interface ShippingRateOption {
  courier: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
  supportsCod: boolean;
}

const CITY_ZONE_MULTIPLIER: Record<string, number> = {
  jakarta: 1.0,
  bogor: 1.0,
  depok: 1.0,
  tangerang: 1.0,
  bekasi: 1.0,
  bandung: 1.1,
  semarang: 1.25,
  yogyakarta: 1.25,
  surabaya: 1.3,
  malang: 1.35,
  denpasar: 1.5,
  bali: 1.5,
  medan: 1.65,
  palembang: 1.45,
  makassar: 1.75,
  balikpapan: 1.75,
  pontianak: 1.65,
  papua: 2.4,
};

function estimateZoneMultiplier(originCity: string, destinationCity: string): number {
  const o = originCity.trim().toLowerCase();
  const d = destinationCity.trim().toLowerCase();
  if (!d) return 1.0;
  if (o && d && (o.includes(d) || d.includes(o))) return 0.7;

  for (const [key, mult] of Object.entries(CITY_ZONE_MULTIPLIER)) {
    if (d.includes(key)) return mult;
  }
  return 1.35;
}

export async function calculateShippingRates(params: {
  originCity?: string | null;
  destinationCity: string;
  weightGrams: number;
  config?: Partial<StoreShippingConfig> | null;
}): Promise<ShippingRateOption[]> {
  const cfg: StoreShippingConfig = {
    ...DEFAULT_SHIPPING_CONFIG,
    ...(params.config ?? {}),
  };

  const weightKg = Math.max(1, Math.ceil((params.weightGrams || 250) / 1000));
  const mult = estimateZoneMultiplier(
    params.originCity || "Bogor",
    params.destinationCity
  );
  const base = Math.max(8000, cfg.defaultFlatShipping || 15000);
  const roundTo500 = (n: number) => Math.round(n / 500) * 500;

  const activeCouriers =
    cfg.couriers && cfg.couriers.length > 0
      ? cfg.couriers
      : DEFAULT_SHIPPING_CONFIG.couriers;

  const rates: ShippingRateOption[] = [];

  for (const courier of activeCouriers) {
    const c = courier.toUpperCase();
    if (c.includes("JNE")) {
      rates.push({
        courier: "JNE",
        service: "REG",
        description: "Layanan Reguler",
        cost: roundTo500(base * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–4 hari",
        supportsCod: true,
      });
      rates.push({
        courier: "JNE",
        service: "YES",
        description: "Yakin Esok Sampai",
        cost: roundTo500(base * 1.75 * mult * weightKg),
        etd: "1 hari",
        supportsCod: false,
      });
    } else if (c.includes("J&T")) {
      rates.push({
        courier: "J&T Express",
        service: "EZ",
        description: "Reguler Nasional (Siap COD)",
        cost: roundTo500(base * 1.05 * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–3 hari",
        supportsCod: true,
      });
    } else if (c.includes("SICEPAT")) {
      rates.push({
        courier: "SiCepat",
        service: "REG",
        description: "SiCepat Reguler",
        cost: roundTo500(base * 0.95 * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–4 hari",
        supportsCod: true,
      });
    } else if (c.includes("ANTERAJA")) {
      rates.push({
        courier: "AnterAja",
        service: "Reguler",
        description: "AnterAja Reguler",
        cost: roundTo500(base * 0.92 * mult * weightKg),
        etd: "2–4 hari",
        supportsCod: true,
      });
    } else if (c.includes("GOSEND") || c.includes("GRAB")) {
      rates.push({
        courier: "GoSend / Grab",
        service: "Instant",
        description: "Kirim Langsung Dalam Kota",
        cost: roundTo500(Math.max(15000, base * 1.4)),
        etd: "2–4 jam",
        supportsCod: false,
      });
    } else {
      rates.push({
        courier,
        service: "Lokal",
        description: "Kurir Toko / Bayar di Tempat",
        cost: roundTo500(Math.max(0, base * 0.65)),
        etd: "Hari yang sama",
        supportsCod: true,
      });
    }
  }

  return rates;
}

