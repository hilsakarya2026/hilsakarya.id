import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";

export async function getSafeSession() {
  try {
    return await auth();
  } catch (err) {
    console.error("Auth session error:", err);
    return null;
  }
}

export async function requireSession() {
  const session = await getSafeSession();
  if (!session?.user?.id) {
    return null;
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (!session || session.user.role !== UserRole.ADMIN) {
    return null;
  }
  return session;
}

export const requireMasterAdmin = requireAdmin;

export async function requireMerchantOrStaffContext() {
  const session = await requireSession();
  if (!session) {
    return null;
  }

  if (session.user.role === UserRole.STAFF) {
    const staffUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { staffStore: true },
    });
    return { session, store: staffUser?.staffStore ?? null };
  }

  let store = await prisma.store.findUnique({
    where: { ownerId: session.user.id },
  });

  if (!store && session.user.role === UserRole.MERCHANT) {
    store = await provisionDefaultStoreForUser({
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
      role: session.user.role,
    });
  }

  return { session, store };
}

export const requireStoreOwnerContext = requireMerchantOrStaffContext;
