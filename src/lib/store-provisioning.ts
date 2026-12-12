import { UserRole, WorkspaceMode } from "@prisma/client";
import { prisma } from "./prisma";
import { generateUniqueStoreSlug } from "./slug";
import { generatePairingCode } from "./pairing-code";

interface ProvisionInput {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: UserRole;
  workspaceMode?: WorkspaceMode;
  whatsappNumber?: string | null;
  category?: string | null;
}

export async function provisionDefaultStoreForUser(user: ProvisionInput) {
  if (user.role === UserRole.ADMIN || user.role === UserRole.STAFF) {
    return null;
  }

  const existing = await prisma.store.findUnique({
    where: { ownerId: user.id },
  });

  if (existing) {
    return existing;
  }

  const mode = user.workspaceMode ?? WorkspaceMode.HYBRID;
  const isStorefrontPublic = mode !== WorkspaceMode.POS;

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
  const pairingCode = generatePairingCode();

  try {
    const created = await prisma.store.create({
      data: {
        ownerId: user.id,
        name: storeName,
        slug,
        category: user.category?.trim() || "Umum",
        whatsappNumber: user.whatsappNumber?.trim() || null,
        devicePairingCode: pairingCode,
        bio: "Selamat datang di toko online resmi kami! Pilih produk favorit Anda dan pesan langsung dengan mudah.",
        logoUrl: user.image ?? null,
        bannerUrl:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
        themeColor: "#F07418",
        layoutStyle: "LINK_BIO_MOBILE",
        workspaceMode: mode,
        isPublished: true,
        isStorefrontPublic,
        isVerified: false,
        isActive: true,
        products: {
          create: [
            {
              name: "Produk Contoh Unggulan",
              slug: "produk-contoh-unggulan",
              sku: "PRD-001",
              barcode: "8990000000018",
              rackLocation: "Rak Utama",
              description:
                "Ini adalah produk contoh otomatis. Edit atau tambahkan produk Anda melalui Dashboard atau Kasir POS.",
              costPrice: 15000,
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
    return prisma.store.findUnique({
      where: { ownerId: user.id },
    });
  }
}
