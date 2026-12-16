import { redirect } from "next/navigation";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import {
  DEFAULT_PAYMENT_GATEWAY_CONFIG,
  type StorePaymentGatewayConfig,
} from "@/lib/integrations/payment-gateway";
import {
  DEFAULT_SHIPPING_CONFIG,
  type StoreShippingConfig,
} from "@/lib/integrations/shipping-gateway";
import { getAllServerIntegrationStatus } from "@/lib/integrations";
import MerchantIntegrationsClient from "@/components/dashboard/MerchantIntegrationsClient";

export const dynamic = "force-dynamic";

export default async function DashboardIntegrationsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const storedPay =
    (ctx.store.paymentGatewayConfig as Partial<StorePaymentGatewayConfig> | null) ??
    {};
  const storedShip =
    (ctx.store.shippingConfig as Partial<StoreShippingConfig> | null) ?? {};

  const serverReadiness = getAllServerIntegrationStatus();

  return (
    <MerchantIntegrationsClient
      storeSlug={ctx.store.slug}
      serverReadiness={serverReadiness}
      initialOriginCity={ctx.store.originCity ?? "Bogor"}
      initialOriginPostalCode={ctx.store.originPostalCode ?? ""}
      initialMetaPixelId={ctx.store.metaPixelId ?? ""}
      initialTiktokPixelId={ctx.store.tiktokPixelId ?? ""}
      initialGtmId={ctx.store.gtmId ?? ""}
      initialPaymentPrefs={{
        enableQris: storedPay.enableQris ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableQris,
        enableVa: storedPay.enableVa ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableVa,
        enableEwallet:
          storedPay.enableEwallet ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableEwallet,
        enableCod: storedPay.enableCod ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableCod,
      }}
      initialShippingConfig={{
        couriers: storedShip.couriers ?? DEFAULT_SHIPPING_CONFIG.couriers,
        codFeePercent:
          storedShip.codFeePercent ?? DEFAULT_SHIPPING_CONFIG.codFeePercent,
        defaultFlatShipping:
          storedShip.defaultFlatShipping ??
          DEFAULT_SHIPPING_CONFIG.defaultFlatShipping,
      }}
    />
  );
}
