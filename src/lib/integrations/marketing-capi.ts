// SERVER-ONLY: Meta Conversions API (CAPI), TikTok Events API & CRM/Google Contacts Sync.
// All access tokens & webhook secrets stay strictly on the server.

import crypto from "node:crypto";

export function getMarketingEnvStatus() {
  return {
    META_CAPI: Boolean(process.env.META_CAPI_ACCESS_TOKEN),
    TIKTOK_EVENTS_API: Boolean(process.env.TIKTOK_EVENTS_ACCESS_TOKEN),
    CRM_WEBHOOK: Boolean(process.env.CRM_SYNC_WEBHOOK_URL),
  };
}

function sha256Lower(value: string | null | undefined): string | undefined {
  if (!value || !value.trim()) return undefined;
  return crypto
    .createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex");
}

export async function dispatchServerConversionAndCrm(params: {
  storeSlug: string;
  storeName: string;
  orderCode: string;
  totalAmount: number;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  metaPixelId?: string | null;
  tiktokPixelId?: string | null;
}): Promise<void> {
  const tasks: Promise<unknown>[] = [];

  // 1. Meta Conversions API (Server-Side Purchase Event)
  if (process.env.META_CAPI_ACCESS_TOKEN && params.metaPixelId) {
    const token = process.env.META_CAPI_ACCESS_TOKEN;
    tasks.push(
      fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(params.metaPixelId)}/events?access_token=${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: [
              {
                event_name: "Purchase",
                event_time: Math.floor(Date.now() / 1000),
                event_id: params.orderCode,
                action_source: "website",
                user_data: {
                  em: params.customerEmail
                    ? [sha256Lower(params.customerEmail)]
                    : undefined,
                  ph: params.customerPhone
                    ? [sha256Lower(params.customerPhone.replace(/\D/g, ""))]
                    : undefined,
                },
                custom_data: {
                  currency: "IDR",
                  value: params.totalAmount,
                  order_id: params.orderCode,
                },
              },
            ],
          }),
        }
      ).catch((err) => console.error("[marketing-capi] Meta CAPI error:", err))
    );
  }

  // 2. TikTok Events API (Server-Side CompletePayment Event)
  if (process.env.TIKTOK_EVENTS_ACCESS_TOKEN && params.tiktokPixelId) {
    tasks.push(
      fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
        method: "POST",
        headers: {
          "Access-Token": process.env.TIKTOK_EVENTS_ACCESS_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event_source: "web",
          event_source_id: params.tiktokPixelId,
          data: [
            {
              event: "CompletePayment",
              event_time: Math.floor(Date.now() / 1000),
              event_id: params.orderCode,
              user: {
                email: sha256Lower(params.customerEmail),
                phone: sha256Lower(params.customerPhone?.replace(/\D/g, "")),
              },
              properties: {
                currency: "IDR",
                value: params.totalAmount,
              },
            },
          ],
        }),
      }).catch((err) => console.error("[marketing-capi] TikTok API error:", err))
    );
  }

  // 3. Google Contacts / CRM Webhook (Server-Side)
  if (process.env.CRM_SYNC_WEBHOOK_URL) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.CRM_SYNC_WEBHOOK_SECRET) {
      headers["X-Hilsakarya-Secret"] = process.env.CRM_SYNC_WEBHOOK_SECRET;
    }
    tasks.push(
      fetch(process.env.CRM_SYNC_WEBHOOK_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({
          event: "order.created",
          storeSlug: params.storeSlug,
          storeName: params.storeName,
          orderCode: params.orderCode,
          totalAmount: params.totalAmount,
          customer: {
            name: params.customerName,
            email: params.customerEmail ?? null,
            phone: params.customerPhone ?? null,
          },
        }),
      }).catch((err) => console.error("[marketing-capi] CRM webhook error:", err))
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

