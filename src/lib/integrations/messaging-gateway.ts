// SERVER-ONLY: WhatsApp & SMS Automation Gateway (Fonnte, Wablas, Zenziva).
// All API tokens are read exclusively from process.env on the server and NEVER sent to the client.

export type MessagingProvider = "FONNTE" | "WABLAS" | "ZENZIVA" | "NONE";

export function getMessagingEnvStatus() {
  return {
    FONNTE: Boolean(process.env.FONNTE_API_KEY),
    WABLAS: Boolean(process.env.WABLAS_API_KEY && process.env.WABLAS_BASE_URL),
    ZENZIVA: Boolean(
      process.env.ZENZIVA_USERKEY && process.env.ZENZIVA_PASSKEY
    ),
  };
}

export function normalizeIndoPhone(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export interface SendMessageInput {
  toPhone: string;
  message: string;
}

export interface SendMessageResult {
  sent: boolean;
  provider: MessagingProvider;
  reason?: string;
}

export async function sendAutomatedMessage(
  input: SendMessageInput
): Promise<SendMessageResult> {
  const target = normalizeIndoPhone(input.toPhone);
  if (!target) {
    return { sent: false, provider: "NONE", reason: "INVALID_PHONE" };
  }

  // 1. Fonnte WhatsApp API
  if (process.env.FONNTE_API_KEY) {
    try {
      const res = await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: {
          Authorization: process.env.FONNTE_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target,
          message: input.message,
        }),
      });
      if (res.ok) return { sent: true, provider: "FONNTE" };
    } catch (err) {
      console.error("[messaging-gateway] Fonnte error:", err);
    }
  }

  // 2. Wablas WhatsApp API
  if (process.env.WABLAS_API_KEY && process.env.WABLAS_BASE_URL) {
    try {
      const base = process.env.WABLAS_BASE_URL.replace(/\/+$/, "");
      const res = await fetch(`${base}/api/send-message`, {
        method: "POST",
        headers: {
          Authorization: process.env.WABLAS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: target,
          message: input.message,
        }),
      });
      if (res.ok) return { sent: true, provider: "WABLAS" };
    } catch (err) {
      console.error("[messaging-gateway] Wablas error:", err);
    }
  }

  // 3. Zenziva WhatsApp / SMS API
  if (process.env.ZENZIVA_USERKEY && process.env.ZENZIVA_PASSKEY) {
    try {
      const res = await fetch(
        "https://console.zenziva.net/wareguler/api/sendWA/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userkey: process.env.ZENZIVA_USERKEY,
            passkey: process.env.ZENZIVA_PASSKEY,
            to: target,
            message: input.message,
          }),
        }
      );
      if (res.ok) return { sent: true, provider: "ZENZIVA" };
    } catch (err) {
      console.error("[messaging-gateway] Zenziva error:", err);
    }
  }

  return { sent: false, provider: "NONE", reason: "NO_SERVER_API_KEY" };
}

