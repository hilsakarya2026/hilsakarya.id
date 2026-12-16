import crypto from "node:crypto";

export type PaymentGatewayProvider = "MANUAL" | "MIDTRANS" | "XENDIT" | "TRIPAY";

export interface StorePaymentGatewayConfig {
  provider: PaymentGatewayProvider;
  enabled: boolean;
  isSandbox: boolean;
  merchantId?: string;
  clientKey?: string;
  enableQris: boolean;
  enableVa: boolean;
  enableEwallet: boolean;
  enableCod: boolean;
}

export const DEFAULT_PAYMENT_GATEWAY_CONFIG: StorePaymentGatewayConfig = {
  provider: "MANUAL",
  enabled: false,
  isSandbox: true,
  enableQris: true,
  enableVa: true,
  enableEwallet: true,
  enableCod: true,
};

export interface StorePaymentPreferences {
  enableQris: boolean;
  enableVa: boolean;
  enableEwallet: boolean;
  enableCod: boolean;
}

export function resolveStorePaymentPreferences(
  paymentGatewayConfig: unknown,
  codConfig?: unknown
): StorePaymentPreferences {
  const cfg =
    paymentGatewayConfig && typeof paymentGatewayConfig === "object"
      ? (paymentGatewayConfig as Partial<StorePaymentGatewayConfig>)
      : {};
  const cod =
    codConfig && typeof codConfig === "object"
      ? (codConfig as { enabled?: boolean })
      : null;

  const enableQris = cfg.enableQris ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableQris;
  const enableVa = cfg.enableVa ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableVa;
  const enableEwallet =
    cfg.enableEwallet ?? DEFAULT_PAYMENT_GATEWAY_CONFIG.enableEwallet;
  const rawCod =
    typeof cfg.enableCod === "boolean"
      ? cfg.enableCod
      : typeof cod?.enabled === "boolean"
      ? cod.enabled
      : DEFAULT_PAYMENT_GATEWAY_CONFIG.enableCod;

  // Guarantee at least one method remains available so checkout is never deadlocked
  if (!enableQris && !enableVa && !enableEwallet && !rawCod) {
    return {
      enableQris: true,
      enableVa: true,
      enableEwallet: false,
      enableCod: false,
    };
  }

  return {
    enableQris,
    enableVa,
    enableEwallet,
    enableCod: rawCod,
  };
}

export function getPaymentGatewayEnvStatus() {
  return {
    MIDTRANS: Boolean(process.env.MIDTRANS_SERVER_KEY),
    XENDIT: Boolean(process.env.XENDIT_SECRET_KEY),
    TRIPAY: Boolean(
      process.env.TRIPAY_API_KEY &&
        process.env.TRIPAY_PRIVATE_KEY &&
        process.env.TRIPAY_MERCHANT_CODE
    ),
  };
}

export interface CreateGatewayPaymentInput {
  provider: PaymentGatewayProvider;
  isSandbox: boolean;
  orderCode: string;
  amount: number;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  successRedirectUrl?: string;
}

export interface CreateGatewayPaymentResult {
  provider: PaymentGatewayProvider;
  paymentReference: string | null;
  paymentUrl: string | null;
  mode: "LIVE_GATEWAY" | "MANUAL_FALLBACK";
}

export async function createGatewayPayment(
  input: CreateGatewayPaymentInput
): Promise<CreateGatewayPaymentResult> {
  // 1. Midtrans Snap Integration (QRIS, VA BCA/BRI/BNI/Mandiri, GoPay, ShopeePay)
  if (input.provider === "MIDTRANS" && process.env.MIDTRANS_SERVER_KEY) {
    try {
      const baseUrl = input.isSandbox
        ? "https://app.sandbox.midtrans.com/snap/v1/transactions"
        : "https://app.midtrans.com/snap/v1/transactions";
      const auth = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString(
        "base64"
      );
      const res = await fetch(baseUrl, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: input.orderCode,
            gross_amount: input.amount,
          },
          customer_details: {
            first_name: input.customerName,
            email: input.customerEmail || undefined,
            phone: input.customerPhone || undefined,
          },
          callbacks: input.successRedirectUrl
            ? { finish: input.successRedirectUrl }
            : undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          provider: "MIDTRANS",
          paymentReference: data.token ?? input.orderCode,
          paymentUrl: data.redirect_url ?? null,
          mode: "LIVE_GATEWAY",
        };
      }
    } catch (err) {
      console.error("[payment-gateway] Midtrans error, falling back to manual:", err);
    }
  }

  // 2. Xendit Invoice Integration (QRIS, VA, E-Wallet, Retail)
  if (input.provider === "XENDIT" && process.env.XENDIT_SECRET_KEY) {
    try {
      const auth = Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString(
        "base64"
      );
      const res = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          external_id: input.orderCode,
          amount: input.amount,
          payer_email: input.customerEmail || undefined,
          description: `Pesanan ${input.orderCode}`,
          currency: "IDR",
          success_redirect_url: input.successRedirectUrl || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          provider: "XENDIT",
          paymentReference: data.id ?? input.orderCode,
          paymentUrl: data.invoice_url ?? null,
          mode: "LIVE_GATEWAY",
        };
      }
    } catch (err) {
      console.error("[payment-gateway] Xendit error, falling back to manual:", err);
    }
  }

  // 3. Tripay Closed Payment Integration (QRIS, VA BCA/BRI/BNI/Mandiri, Alfamart)
  if (
    input.provider === "TRIPAY" &&
    process.env.TRIPAY_API_KEY &&
    process.env.TRIPAY_PRIVATE_KEY &&
    process.env.TRIPAY_MERCHANT_CODE
  ) {
    try {
      const baseUrl = input.isSandbox
        ? "https://tripay.co.id/api-sandbox/transaction/create"
        : "https://tripay.co.id/api/transaction/create";
      const merchantCode = process.env.TRIPAY_MERCHANT_CODE;
      const privateKey = process.env.TRIPAY_PRIVATE_KEY;
      const signature = crypto
        .createHmac("sha256", privateKey)
        .update(`${merchantCode}${input.orderCode}${input.amount}`)
        .digest("hex");

      const res = await fetch(baseUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.TRIPAY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          method: process.env.TRIPAY_DEFAULT_CHANNEL || "QRIS",
          merchant_ref: input.orderCode,
          amount: input.amount,
          customer_name: input.customerName,
          customer_email: input.customerEmail || "customer@hilsakarya.id",
          customer_phone: input.customerPhone || "081200000000",
          order_items: [
            {
              name: `Pesanan ${input.orderCode}`,
              price: input.amount,
              quantity: 1,
            },
          ],
          return_url: input.successRedirectUrl || undefined,
          signature,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          success?: boolean;
          data?: { reference?: string; checkout_url?: string };
        };
        if (json.success && json.data) {
          return {
            provider: "TRIPAY",
            paymentReference: json.data.reference ?? input.orderCode,
            paymentUrl: json.data.checkout_url ?? null,
            mode: "LIVE_GATEWAY",
          };
        }
      }
    } catch (err) {
      console.error("[payment-gateway] Tripay error, falling back to manual:", err);
    }
  }

  // 4. Default / Manual Fallback (QRIS Toko / Transfer Bank / COD)
  return {
    provider: "MANUAL",
    paymentReference: null,
    paymentUrl: null,
    mode: "MANUAL_FALLBACK",
  };
}

export function verifyTripaySignature(params: {
  rawBody: string;
  signatureHeader: string;
}): boolean {
  const privateKey = process.env.TRIPAY_PRIVATE_KEY;
  if (!privateKey || !params.signatureHeader) return false;
  const expected = crypto
    .createHmac("sha256", privateKey)
    .update(params.rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(params.signatureHeader, "utf8")
    );
  } catch {
    return false;
  }
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;
  const expected = crypto
    .createHash("sha512")
    .update(`${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(params.signatureKey, "utf8")
    );
  } catch {
    return false;
  }
}

