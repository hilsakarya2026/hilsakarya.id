// SERVER-ONLY Unified Integration Hub & Automation Dispatcher.
// Only boolean readiness statuses may be serialized to the dashboard UI — NEVER API keys.

import { getPaymentGatewayEnvStatus } from "@/lib/integrations/payment-gateway";
import { getShippingEnvStatus } from "@/lib/integrations/shipping-gateway";
import {
  getMessagingEnvStatus,
  sendAutomatedMessage,
} from "@/lib/integrations/messaging-gateway";
import {
  getEmailEnvStatus,
  sendOrderEmailNotification,
  syncCustomerToEmailAudience,
} from "@/lib/integrations/email-gateway";
import {
  dispatchServerConversionAndCrm,
  getMarketingEnvStatus,
} from "@/lib/integrations/marketing-capi";
import {
  extractAutomationConfig,
  renderAutomationTemplate,
} from "@/lib/automations";

export interface ServerIntegrationReadiness {
  payment: { MIDTRANS: boolean; XENDIT: boolean; TRIPAY: boolean };
  shipping: { RAJAONGKIR: boolean; BITESHIP: boolean };
  messaging: { FONNTE: boolean; WABLAS: boolean; ZENZIVA: boolean };
  email: { RESEND: boolean; MAILCHIMP: boolean };
  marketing: {
    META_CAPI: boolean;
    TIKTOK_EVENTS_API: boolean;
    CRM_WEBHOOK: boolean;
  };
}

export function getAllServerIntegrationStatus(): ServerIntegrationReadiness {
  return {
    payment: getPaymentGatewayEnvStatus(),
    shipping: getShippingEnvStatus(),
    messaging: getMessagingEnvStatus(),
    email: getEmailEnvStatus(),
    marketing: getMarketingEnvStatus(),
  };
}

export async function dispatchOrderCreatedAutomations(params: {
  storeSlug: string;
  storeName: string;
  orderCode: string;
  totalAmount: number;
  paymentMethod: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  metaPixelId?: string | null;
  tiktokPixelId?: string | null;
  themeConfig?: unknown;
}): Promise<void> {
  const formattedTotal = `Rp ${params.totalAmount.toLocaleString("id-ID")}`;
  const autoCfg = extractAutomationConfig(params.themeConfig);

  const tasks: Promise<unknown>[] = [];

  // 1. Automated WhatsApp / SMS order confirmation using merchant's custom template
  if (autoCfg.welcomeEnabled && params.customerPhone) {
    const customMsg = renderAutomationTemplate(autoCfg.welcomeTemplate, {
      nama: params.customerName,
      orderCode: params.orderCode,
      total: formattedTotal,
      toko: params.storeName,
      paymentMethod: params.paymentMethod,
    });
    tasks.push(
      sendAutomatedMessage({
        toPhone: params.customerPhone,
        message: customMsg,
      })
    );
  }

  // 2. Transactional Email + Audience Sync (if enabled & server key configured)
  if (autoCfg.emailEnabled && params.customerEmail) {
    const subject = renderAutomationTemplate(autoCfg.emailSubject, {
      nama: params.customerName,
      orderCode: params.orderCode,
      total: formattedTotal,
      toko: params.storeName,
    });
    tasks.push(
      sendOrderEmailNotification({
        toEmail: params.customerEmail,
        subject,
        html: `<p>Halo <strong>${params.customerName}</strong>,</p><p>Pesanan <strong>${params.orderCode}</strong> di <strong>${params.storeName}</strong> sebesar <strong>${formattedTotal}</strong> (${params.paymentMethod}) telah kami terima dan sedang diproses.</p>`,
      })
    );
    tasks.push(
      syncCustomerToEmailAudience({
        email: params.customerEmail,
        name: params.customerName,
        storeSlug: params.storeSlug,
      })
    );
  }

  // 3. Server-side Meta CAPI, TikTok Events API & CRM/Google Contacts Sync
  tasks.push(
    dispatchServerConversionAndCrm({
      storeSlug: params.storeSlug,
      storeName: params.storeName,
      orderCode: params.orderCode,
      totalAmount: params.totalAmount,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      metaPixelId: params.metaPixelId,
      tiktokPixelId: params.tiktokPixelId,
    })
  );

  await Promise.allSettled(tasks);
}

