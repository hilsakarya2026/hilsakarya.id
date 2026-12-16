import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";

export const getSafeSession = cache(async () => {
  try {
    return await auth();
  } catch (err) {
    console.error("Auth session error:", err);
    return null;
  }
});

export const requireSession = cache(async () => {
  const session = await getSafeSession();
  if (!session?.user?.id) {
    return null;
  }
  return session;
});

export const requireAdmin = cache(async () => {
  const session = await requireSession();
  if (!session || session.user.role !== UserRole.ADMIN) {
    return null;
  }
  return session;
});

export const requireMasterAdmin = requireAdmin;

export const requireMerchantOrStaffContext = cache(async () => {
  const session = await requireSession();
  if (!session) {
    return null;
  }

  if (session.user.role === UserRole.STAFF) {
    const staffUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { staffStore: true, store: true },
    });
    return { session, store: staffUser?.staffStore ?? staffUser?.store ?? null };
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
});

export const requireStoreOwnerContext = cache(async () => {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx || ctx.session.user.role === UserRole.STAFF) {
    return null;
  }
  return ctx;
});
