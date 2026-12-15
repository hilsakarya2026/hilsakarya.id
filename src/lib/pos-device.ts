import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";
export { generatePairingCode } from "./pairing-code";

export const POS_DEVICE_COOKIE = "hk_pos_device";

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "hilsakarya-pos-device-fallback-secret"
  );
}

export function signPosDeviceToken(storeId: string, deviceId?: string): string {
  const payload = deviceId ? `${storeId}.${deviceId}` : storeId;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
  return `${payload}.${sig}`;
}

export function verifyPosDeviceToken(
  token: string | undefined
): { storeId: string; deviceId: string | null } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2 && parts.length !== 3) return null;

  const storeId = parts[0];
  const deviceId = parts.length === 3 ? parts[1] : null;
  const sig = parts[parts.length - 1];
  if (!storeId || !sig) return null;

  const payload = deviceId ? `${storeId}.${deviceId}` : storeId;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
  try {
    if (
      crypto.timingSafeEqual(
        Buffer.from(sig, "utf8"),
        Buffer.from(expected, "utf8")
      )
    ) {
      return { storeId, deviceId };
    }
  } catch {
    return null;
  }
  return null;
}

export function parseDeviceNameFromUA(ua: string | null): string {
  if (!ua) return "Perangkat Kasir POS";
  const browser = ua.includes("Edg")
    ? "Edge"
    : ua.includes("Chrome")
    ? "Chrome"
    : ua.includes("Firefox")
    ? "Firefox"
    : ua.includes("Safari")
    ? "Safari"
    : "Browser";
  const os = ua.includes("Android")
    ? "Android"
    : ua.includes("iPhone") || ua.includes("iPad")
    ? "iOS"
    : ua.includes("Windows")
    ? "Windows"
    : ua.includes("Mac")
    ? "macOS"
    : ua.includes("Linux")
    ? "Linux"
    : "Perangkat";
  return `${browser} · ${os}`;
}

export async function getPairedPosStoreId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(POS_DEVICE_COOKIE)?.value;
    const verified = verifyPosDeviceToken(token);
    if (!verified) return null;

    if (verified.deviceId) {
      const device = await prisma.posDevice.findFirst({
        where: {
          id: verified.deviceId,
          storeId: verified.storeId,
          isRevoked: false,
        },
        select: { id: true },
      });
      if (!device) return null;
    }

    return verified.storeId;
  } catch {
    return null;
  }
}

export async function resolvePosStoreContext() {
  const [pairedStoreId, ctx] = await Promise.all([
    getPairedPosStoreId(),
    requireMerchantOrStaffContext(),
  ]);

  const storeId = pairedStoreId ?? ctx?.store?.id ?? null;
  if (!storeId) return null;

  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: {
      id: true,
      ownerId: true,
      name: true,
      slug: true,
      whatsappNumber: true,
      qrisImageUrl: true,
      devicePairingCode: true,
      workspaceMode: true,
      isActive: true,
    },
  });

  if (!store || !store.isActive) return null;

  return {
    store,
    sessionUserId: ctx?.session?.user?.id ?? null,
    userRole: ctx?.session?.user?.role ?? "CASHIER",
  };
}
