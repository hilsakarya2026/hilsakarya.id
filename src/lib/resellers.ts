export interface StoreReseller {
  id: string;
  name: string;
  phone: string;
  code: string;
  commissionPercent: number;
  isActive: boolean;
  createdAt: string;
}

export function extractResellers(themeConfig: unknown): StoreReseller[] {
  if (!themeConfig || typeof themeConfig !== "object") return [];
  const raw = (themeConfig as Record<string, unknown>).resellers;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is StoreReseller => Boolean(r && typeof r === "object" && "code" in r))
    .map((r) => ({
      id: String(r.id || r.code),
      name: String(r.name || "Reseller"),
      phone: String(r.phone || ""),
      code: String(r.code).trim().toUpperCase(),
      commissionPercent: Math.min(50, Math.max(1, Number(r.commissionPercent) || 10)),
      isActive: Boolean(r.isActive),
      createdAt: String(r.createdAt || new Date().toISOString()),
    }));
}

