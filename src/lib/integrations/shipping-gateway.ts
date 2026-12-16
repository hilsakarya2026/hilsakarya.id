// SERVER-ONLY: Never import this file in Client Components.
// All API keys live strictly in process.env on the server.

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
  couriers: [
    "JNE",
    "J&T Express",
    "SAP Express",
    "Ninja Xpress",
    "ID Express",
    "SiCepat",
    "AnterAja",
    "Kurir Toko / COD",
  ],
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

function estimateZoneMultiplier(
  originCity: string,
  destinationCity: string
): number {
  const o = originCity.trim().toLowerCase();
  const d = destinationCity.trim().toLowerCase();
  if (!d) return 1.0;
  if (o && d && (o.includes(d) || d.includes(o))) return 0.7;

  for (const [key, mult] of Object.entries(CITY_ZONE_MULTIPLIER)) {
    if (d.includes(key)) return mult;
  }
  return 1.35;
}

/**
 * Optional live Biteship rate query when BITESHIP_API_KEY is configured in server .env
 * and postal codes are provided. Falls back silently to zone estimator on failure.
 */
async function tryFetchBiteshipRates(params: {
  originPostalCode?: string | null;
  destinationPostalCode?: string | null;
  weightGrams: number;
  couriers: string[];
}): Promise<ShippingRateOption[] | null> {
  const apiKey = process.env.BITESHIP_API_KEY;
  if (!apiKey || !params.originPostalCode || !params.destinationPostalCode) {
    return null;
  }

  const courierCodes = params.couriers
    .map((c) => {
      const up = c.toUpperCase();
      if (up.includes("JNE")) return "jne";
      if (up.includes("J&T")) return "jnt";
      if (up.includes("SAP")) return "sap";
      if (up.includes("NINJA")) return "ninja";
      if (up.includes("ID EXPRESS")) return "idexpress";
      if (up.includes("SICEPAT")) return "sicepat";
      if (up.includes("ANTERAJA")) return "anteraja";
      return null;
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  if (courierCodes.length === 0) return null;

  try {
    const res = await fetch("https://api.biteship.com/v1/rates/couriers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        origin_postal_code: Number(params.originPostalCode),
        destination_postal_code: Number(params.destinationPostalCode),
        couriers: Array.from(new Set(courierCodes)).join(","),
        items: [
          {
            name: "Paket Pesanan",
            weight: Math.max(100, params.weightGrams || 250),
            quantity: 1,
            value: 50000,
          },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data.pricing) || data.pricing.length === 0) return null;

    return data.pricing.slice(0, 12).map(
      (p: {
        courier_name?: string;
        courier_service_name?: string;
        description?: string;
        price?: number;
        duration?: string;
        available_for_cash_on_delivery?: boolean;
      }) => ({
        courier: p.courier_name || "Kurir",
        service: p.courier_service_name || "Reguler",
        description: p.description || "Layanan Pengiriman",
        cost: Math.max(0, Math.round(Number(p.price ?? 0))),
        etd: p.duration || "2–4 hari",
        supportsCod: Boolean(p.available_for_cash_on_delivery),
      })
    );
  } catch (err) {
    console.error("[shipping-gateway] Biteship error, using fallback:", err);
    return null;
  }
}

export async function calculateShippingRates(params: {
  originCity?: string | null;
  originPostalCode?: string | null;
  destinationCity: string;
  destinationPostalCode?: string | null;
  weightGrams: number;
  config?: Partial<StoreShippingConfig> | null;
}): Promise<ShippingRateOption[]> {
  const cfg: StoreShippingConfig = {
    ...DEFAULT_SHIPPING_CONFIG,
    ...(params.config ?? {}),
  };

  const activeCouriers =
    cfg.couriers && cfg.couriers.length > 0
      ? cfg.couriers
      : DEFAULT_SHIPPING_CONFIG.couriers;

  // 1. Live Server-Side Biteship API if configured in .env
  const liveRates = await tryFetchBiteshipRates({
    originPostalCode: params.originPostalCode,
    destinationPostalCode: params.destinationPostalCode,
    weightGrams: params.weightGrams,
    couriers: activeCouriers,
  });
  if (liveRates && liveRates.length > 0) {
    return liveRates;
  }

  // 2. Built-in Zone Estimator Fallback (Ready out-of-the-box before API key is added)
  const weightKg = Math.max(1, Math.ceil((params.weightGrams || 250) / 1000));
  const mult = estimateZoneMultiplier(
    params.originCity || "Bogor",
    params.destinationCity
  );
  const base = Math.max(8000, cfg.defaultFlatShipping || 15000);
  const roundTo500 = (n: number) => Math.round(n / 500) * 500;

  const rates: ShippingRateOption[] = [];

  for (const courier of activeCouriers) {
    const c = courier.toUpperCase();
    if (c.includes("JNE")) {
      rates.push({
        courier: "JNE",
        service: "REG",
        description: "Layanan Reguler (Siap COD)",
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
    } else if (c.includes("SAP")) {
      rates.push({
        courier: "SAP Express",
        service: "REG",
        description: "SAP Reguler Nasional (Siap COD)",
        cost: roundTo500(base * 0.96 * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–4 hari",
        supportsCod: true,
      });
    } else if (c.includes("NINJA")) {
      rates.push({
        courier: "Ninja Xpress",
        service: "STANDARD",
        description: "Ninja Standard (Siap COD)",
        cost: roundTo500(base * 0.98 * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–3 hari",
        supportsCod: true,
      });
    } else if (c.includes("ID EXPRESS")) {
      rates.push({
        courier: "ID Express",
        service: "STD",
        description: "ID Express Reguler (Siap COD)",
        cost: roundTo500(base * 0.94 * mult * weightKg),
        etd: mult <= 1.1 ? "1–2 hari" : "2–4 hari",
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
