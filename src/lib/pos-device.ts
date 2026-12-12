import crypto from "node:crypto";
import { cookies } from "next/headers";

export const POS_DEVICE_COOKIE = "hk_pos_device";

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "hilsakarya-pos-device-fallback-secret"
  );
}

export function generatePairingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `HK-${code}`;
}

export function signPosDeviceToken(storeId: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(storeId)
    .digest("hex")
    .slice(0, 32);
  return `${storeId}.${sig}`;
}

export function verifyPosDeviceToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [storeId, sig] = parts;
  if (!storeId || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(storeId)
    .digest("hex")
    .slice(0, 32);
  try {
    if (
      crypto.timingSafeEqual(
        Buffer.from(sig, "utf8"),
        Buffer.from(expected, "utf8")
      )
    ) {
      return storeId;
    }
  } catch {
    return null;
  }
  return null;
}

export async function getPairedPosStoreId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(POS_DEVICE_COOKIE)?.value;
    return verifyPosDeviceToken(token);
  } catch {
    return null;
  }
}

