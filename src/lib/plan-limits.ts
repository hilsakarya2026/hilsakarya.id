export type PlanTierSlug = "personal" | "business" | "enterprise";

export interface PlanQuotaLimits {
  tier: PlanTierSlug;
  maxProducts: number | null; // null = unlimited
  maxMonthlyOrders: number;
  maxTeamMembers: number;
  maxResellers: number | null; // 0 = disabled, null = unlimited
}

export function resolveStorePlanLimits(params: {
  plan: string;
  themeConfig: unknown;
}): PlanQuotaLimits {
  const theme =
    params.themeConfig && typeof params.themeConfig === "object"
      ? (params.themeConfig as Record<string, unknown>)
      : {};
  const tierRaw = String(theme.subscriptionTier || "").toLowerCase();

  if (tierRaw === "enterprise") {
    return {
      tier: "enterprise",
      maxProducts: null,
      maxMonthlyOrders: 200000,
      maxTeamMembers: 100,
      maxResellers: null,
    };
  }

  if (tierRaw === "business" || params.plan === "PRO") {
    return {
      tier: "business",
      maxProducts: null,
      maxMonthlyOrders: 25000,
      maxTeamMembers: 25,
      maxResellers: 1000,
    };
  }

  return {
    tier: "personal",
    maxProducts: 50,
    maxMonthlyOrders: 5000,
    maxTeamMembers: 5,
    maxResellers: 50,
  };
}

