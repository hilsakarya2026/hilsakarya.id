export interface ProductVariantGroup {
  label: string;
  options: string[];
}

export type ProductVariantsMap = Record<string, ProductVariantGroup[]>;

export function extractProductVariantsMap(
  themeConfig: unknown
): ProductVariantsMap {
  if (!themeConfig || typeof themeConfig !== "object") return {};
  const raw = (themeConfig as Record<string, unknown>).productVariants;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};

  const out: ProductVariantsMap = {};
  for (const [productId, groups] of Object.entries(
    raw as Record<string, unknown>
  )) {
    if (!Array.isArray(groups)) continue;
    const valid = groups
      .filter(
        (g): g is ProductVariantGroup =>
          Boolean(
            g &&
              typeof g === "object" &&
              "label" in g &&
              "options" in g &&
              Array.isArray((g as ProductVariantGroup).options)
          )
      )
      .map((g) => ({
        label: String(g.label).trim(),
        options: g.options
          .map((o) => String(o).trim())
          .filter(Boolean),
      }))
      .filter((g) => g.label.length > 0 && g.options.length > 0);
    if (valid.length > 0) {
      out[productId] = valid;
    }
  }
  return out;
}

