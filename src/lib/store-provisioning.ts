import { UserRole } from "@prisma/client";
import { prisma } from "./prisma";
import { generateUniqueStoreSlug } from "./slug";

interface ProvisionInput {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: UserRole;
}

export async function provisionDefaultStoreForUser(user: ProvisionInput) {
  if (user.role === UserRole.MASTER_ADMIN) {
    return null;
  }

  const existing = await prisma.store.findUnique({
    where: { ownerId: user.id },
  });

  if (existing) {
    return existing;
  }

  const rawDisplay =
    user.name?.trim() ||
    user.email?.split("@")[0]?.replace(/[._-]+/g, " ") ||
    "Toko Baru";

  const displayName =
    rawDisplay.length > 40 ? rawDisplay.slice(0, 40) : rawDisplay;
  const storeName =
    displayName.toLowerCase().includes("toko") ||
    displayName.toLowerCase().includes("kedai") ||
    displayName.toLowerCase().includes("store")
      ? displayName
      : `Toko ${displayName}`;

  const slug = await generateUniqueStoreSlug(rawDisplay);

  try {
    const created = await prisma.store.create({
      data: {
        ownerId: user.id,
        name: storeName,
        slug,
        bio: "Selamat datang di toko online resmi kami! Pilih produk favorit Anda dan pesan langsung dengan mudah.",
        logoUrl: user.image ?? null,
        bannerUrl:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
        themeColor: "#E60012",
        layoutStyle: "LINK_BIO_MOBILE",
        isVerified: false,
        isActive: true,
        products: {
          create: [
            {
              name: "Produk Contoh Unggulan",
              slug: "produk-contoh-unggulan",
              description:
                "Ini adalah produk contoh otomatis. Edit atau tambahkan produk Anda melalui Dashboard Merchant.",
              price: 25000,
              stock: 20,
              category: "Unggulan",
              imageUrl:
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80",
              badge: "Starter",
              isActive: true,
              sortOrder: 1,
            },
          ],
        },
      },
    });
    return created;
  } catch {
    // Handle possible race condition if another concurrent login created it first
    return prisma.store.findUnique({
      where: { ownerId: user.id },
    });
  }
}

