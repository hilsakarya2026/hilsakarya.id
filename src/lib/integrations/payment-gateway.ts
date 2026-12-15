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

export function getPaymentGatewayEnvStatus() {
  return {
    MIDTRANS: Boolean(process.env.MIDTRANS_SERVER_KEY),
    XENDIT: Boolean(process.env.XENDIT_SECRET_KEY),
    TRIPAY: Boolean(process.env.TRIPAY_API_KEY),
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

  // 3. Default / Manual Fallback (QRIS Toko / Transfer Bank / COD)
  return {
    provider: "MANUAL",
    paymentReference: null,
    paymentUrl: null,
    mode: "MANUAL_FALLBACK",
  };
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

