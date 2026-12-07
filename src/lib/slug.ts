import { prisma } from "./prisma";

export function slugify(input: string): string {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || "toko";
}

export async function generateUniqueStoreSlug(
  seedText: string,
  excludeStoreId?: string
): Promise<string> {
  const base = slugify(seedText).slice(0, 36);
  let candidate = base;
  let attempts = 0;

  while (attempts < 15) {
    const existing = await prisma.store.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing || (excludeStoreId && existing.id === excludeStoreId)) {
      return candidate;
    }

    const suffix = Math.floor(1000 + Math.random() * 9000);
    candidate = `${base}-${suffix}`;
    attempts++;
  }

  return `${base}-${Date.now().toString().slice(-6)}`;
}

export async function generateUniqueProductSlug(
  storeId: string,
  name: string,
  excludeProductId?: string
): Promise<string> {
  const base = slugify(name).slice(0, 48);
  let candidate = base;
  let attempts = 0;

  while (attempts < 15) {
    const existing = await prisma.product.findUnique({
      where: {
        storeId_slug: {
          storeId,
          slug: candidate,
        },
      },
      select: { id: true },
    });

    if (!existing || (excludeProductId && existing.id === excludeProductId)) {
      return candidate;
    }

    const suffix = Math.floor(100 + Math.random() * 900);
    candidate = `${base}-${suffix}`;
    attempts++;
  }

  return `${base}-${Date.now().toString().slice(-5)}`;
}

