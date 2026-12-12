import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";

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

