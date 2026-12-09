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

export async function requireMasterAdmin() {
  const session = await requireSession();
  if (!session || session.user.role !== UserRole.MASTER_ADMIN) {
    return null;
  }
  return session;
}

export async function requireStoreOwnerContext() {
  const session = await requireSession();
  if (!session) {
    return null;
  }

  let store = await prisma.store.findUnique({
    where: { ownerId: session.user.id },
  });

  if (!store && session.user.role === UserRole.STORE_OWNER) {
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

