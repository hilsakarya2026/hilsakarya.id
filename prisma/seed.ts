import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, UserRole, StoreLayoutStyle, OrderStatus, PaymentMethod } from "@prisma/client";
import { DEFAULT_LANDING_CONFIG } from "../src/lib/defaults";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding HilsaKarya.id database...");

  // 1. Seed LandingConfig singleton ("main")
  await prisma.landingConfig.upsert({
    where: { id: "main" },
    update: {
      platformName: DEFAULT_LANDING_CONFIG.platformName,
      primaryColor: DEFAULT_LANDING_CONFIG.primaryColor,
      secondaryColor: DEFAULT_LANDING_CONFIG.secondaryColor,
      heroTitle: DEFAULT_LANDING_CONFIG.heroTitle,
      heroSubtitle: DEFAULT_LANDING_CONFIG.heroSubtitle,
      heroImageUrl: DEFAULT_LANDING_CONFIG.heroImageUrl,
      heroCtaText: DEFAULT_LANDING_CONFIG.heroCtaText,
      heroSecondaryCtaText: DEFAULT_LANDING_CONFIG.heroSecondaryCtaText,
      statsJson: DEFAULT_LANDING_CONFIG.statsJson as unknown as object,
      promoCardsJson: DEFAULT_LANDING_CONFIG.promoCardsJson as unknown as object,
      aboutTitle: DEFAULT_LANDING_CONFIG.aboutTitle,
      aboutDescription: DEFAULT_LANDING_CONFIG.aboutDescription,
      aboutImageUrl: DEFAULT_LANDING_CONFIG.aboutImageUrl,
      howItWorksJson: DEFAULT_LANDING_CONFIG.howItWorksJson as unknown as object,
      hotline: DEFAULT_LANDING_CONFIG.hotline,
      operationalHours: DEFAULT_LANDING_CONFIG.operationalHours,
      headOfficeAddress: DEFAULT_LANDING_CONFIG.headOfficeAddress,
      officialStatementTitle: DEFAULT_LANDING_CONFIG.officialStatementTitle,
      officialStatementBody: DEFAULT_LANDING_CONFIG.officialStatementBody,
      whatsappUrl: DEFAULT_LANDING_CONFIG.whatsappUrl,
      instagramUrl: DEFAULT_LANDING_CONFIG.instagramUrl,
      tiktokUrl: DEFAULT_LANDING_CONFIG.tiktokUrl,
      footerDescription: DEFAULT_LANDING_CONFIG.footerDescription,
      copyrightText: DEFAULT_LANDING_CONFIG.copyrightText,
    },
    create: {
      id: "main",
      platformName: DEFAULT_LANDING_CONFIG.platformName,
      logoUrl: DEFAULT_LANDING_CONFIG.logoUrl,
      primaryColor: DEFAULT_LANDING_CONFIG.primaryColor,
      secondaryColor: DEFAULT_LANDING_CONFIG.secondaryColor,
      heroTitle: DEFAULT_LANDING_CONFIG.heroTitle,
      heroSubtitle: DEFAULT_LANDING_CONFIG.heroSubtitle,
      heroImageUrl: DEFAULT_LANDING_CONFIG.heroImageUrl,
      heroCtaText: DEFAULT_LANDING_CONFIG.heroCtaText,
      heroSecondaryCtaText: DEFAULT_LANDING_CONFIG.heroSecondaryCtaText,
      statsJson: DEFAULT_LANDING_CONFIG.statsJson as unknown as object,
      promoCardsJson: DEFAULT_LANDING_CONFIG.promoCardsJson as unknown as object,
      aboutTitle: DEFAULT_LANDING_CONFIG.aboutTitle,
      aboutDescription: DEFAULT_LANDING_CONFIG.aboutDescription,
      aboutImageUrl: DEFAULT_LANDING_CONFIG.aboutImageUrl,
      howItWorksJson: DEFAULT_LANDING_CONFIG.howItWorksJson as unknown as object,
      hotline: DEFAULT_LANDING_CONFIG.hotline,
      operationalHours: DEFAULT_LANDING_CONFIG.operationalHours,
      headOfficeAddress: DEFAULT_LANDING_CONFIG.headOfficeAddress,
      officialStatementTitle: DEFAULT_LANDING_CONFIG.officialStatementTitle,
      officialStatementBody: DEFAULT_LANDING_CONFIG.officialStatementBody,
      whatsappUrl: DEFAULT_LANDING_CONFIG.whatsappUrl,
      instagramUrl: DEFAULT_LANDING_CONFIG.instagramUrl,
      tiktokUrl: DEFAULT_LANDING_CONFIG.tiktokUrl,
      footerDescription: DEFAULT_LANDING_CONFIG.footerDescription,
      copyrightText: DEFAULT_LANDING_CONFIG.copyrightText,
    },
  });

  // 2. Seed dedicated MASTER_ADMIN accounts
  const adminPasswordHash = await bcrypt.hash("Admin123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@platform.com" },
    update: {
      name: "Master Admin HilsaKarya",
      role: UserRole.MASTER_ADMIN,
      passwordHash: adminPasswordHash,
    },
    create: {
      name: "Master Admin HilsaKarya",
      email: "admin@platform.com",
      role: UserRole.MASTER_ADMIN,
      passwordHash: adminPasswordHash,
      emailVerified: new Date(),
    },
  });

  const masterPasswordHash = await bcrypt.hash("MasterHilsa2026!", 12);
  await prisma.user.upsert({
    where: { email: "master@hilsakarya.id" },
    update: {
      name: "Owner Master Admin",
      role: UserRole.MASTER_ADMIN,
      passwordHash: masterPasswordHash,
    },
    create: {
      name: "Owner Master Admin",
      email: "master@hilsakarya.id",
      role: UserRole.MASTER_ADMIN,
      passwordHash: masterPasswordHash,
      emailVerified: new Date(),
    },
  });

  // 3. Seed Demo Store Owner 1: Kedai Matcha & Boba Nusantara
  const owner1PasswordHash = await bcrypt.hash("Merchant123!", 12);
  const owner1 = await prisma.user.upsert({
    where: { email: "boba@hilsakarya.id" },
    update: {
      name: "Raka Pratama",
      role: UserRole.STORE_OWNER,
      passwordHash: owner1PasswordHash,
    },
    create: {
      name: "Raka Pratama",
      email: "boba@hilsakarya.id",
      role: UserRole.STORE_OWNER,
      passwordHash: owner1PasswordHash,
      emailVerified: new Date(),
    },
  });

  const store1 = await prisma.store.upsert({
    where: { ownerId: owner1.id },
    update: {},
    create: {
      ownerId: owner1.id,
      name: "Kedai Segar Nusantara",
      slug: "kedai-segar-nusantara",
      bio: "Es krim lembut, boba brown sugar, dan teh buah segar pilihan setiap hari. Pesan instan tanpa antre!",
      logoUrl:
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80",
      bannerUrl:
        "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80",
      themeColor: "#E60012",
      layoutStyle: StoreLayoutStyle.LINK_BIO_MOBILE,
      isVerified: true,
      isActive: true,
      whatsappNumber: "6281234567890",
    },
  });

  const store1Products = [
    {
      name: "Boba Sundae Signature",
      slug: "boba-sundae-signature",
      description:
        "Es krim vanila lembut dengan topping boba brown sugar hangat dan saus karamel khas.",
      price: 18000,
      stock: 48,
      category: "Es Krim & Sundae",
      imageUrl:
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80",
      badge: "Terlaris",
      sortOrder: 1,
    },
    {
      name: "Fresh Squeezed Lemonade",
      slug: "fresh-squeezed-lemonade",
      description:
        "Perasan lemon segar ukuran jumbo dengan es kristal dingin yang menyegarkan hari Anda.",
      price: 12000,
      stock: 75,
      category: "Minuman Segar",
      imageUrl:
        "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80",
      badge: "Segar",
      sortOrder: 2,
    },
    {
      name: "Matcha Creamy Milk Tea",
      slug: "matcha-creamy-milk-tea",
      description:
        "Perpaduan teh hijau Uji Jepang autentik dan susu segar creamy dengan pilihan level gula.",
      price: 22000,
      stock: 30,
      category: "Milk Tea",
      imageUrl:
        "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80",
      badge: "Favorit",
      sortOrder: 3,
    },
    {
      name: "Paket Rame 4 Cup Mix",
      slug: "paket-rame-4-cup-mix",
      description:
        "Paket hemat 4 cup pilihan menu favorit untuk dinikmati bersama teman dan keluarga.",
      price: 62000,
      stock: 20,
      category: "Paket Hemat",
      imageUrl:
        "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=700&q=80",
      badge: "Hemat 15%",
      sortOrder: 4,
    },
  ];

  for (const prod of store1Products) {
    await prisma.product.upsert({
      where: { storeId_slug: { storeId: store1.id, slug: prod.slug } },
      update: {},
      create: {
        storeId: store1.id,
        ...prod,
      },
    });
  }

  // 4. Seed Demo Store Owner 2: Studio Kriya & Lifestyle
  const owner2PasswordHash = await bcrypt.hash("Merchant123!", 12);
  const owner2 = await prisma.user.upsert({
    where: { email: "kriya@hilsakarya.id" },
    update: {
      name: "Siti Aminah",
      role: UserRole.STORE_OWNER,
      passwordHash: owner2PasswordHash,
    },
    create: {
      name: "Siti Aminah",
      email: "kriya@hilsakarya.id",
      role: UserRole.STORE_OWNER,
      passwordHash: owner2PasswordHash,
      emailVerified: new Date(),
    },
  });

  const store2 = await prisma.store.upsert({
    where: { ownerId: owner2.id },
    update: {},
    create: {
      ownerId: owner2.id,
      name: "Kriya Lokal Studio",
      slug: "kriya-lokal-studio",
      bio: "Merchandise harian, tumbler stainless, dan totebag kanvas desain eksklusif karya anak bangsa.",
      logoUrl:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
      bannerUrl:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      themeColor: "#D90429",
      layoutStyle: StoreLayoutStyle.RETAIL_GRID,
      isVerified: true,
      isActive: true,
      whatsappNumber: "6289876543210",
    },
  });

  const store2Products = [
    {
      name: "Tumbler Thermal Merah 500ml",
      slug: "tumbler-thermal-merah-500ml",
      description:
        "Botol minum stainless steel tahan panas dan dingin hingga 12 jam dengan finishing matte.",
      price: 129000,
      stock: 35,
      category: "Drinkware",
      imageUrl:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80",
      badge: "Best Seller",
      sortOrder: 1,
    },
    {
      name: "Totebag Kanvas Premium",
      slug: "totebag-kanvas-premium",
      description:
        "Tas belanja kanvas tebal 12oz dengan saku laptop internal dan jahitan ganda yang kuat.",
      price: 89000,
      stock: 50,
      category: "Tas & Aksesoris",
      imageUrl:
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=700&q=80",
      badge: "Baru",
      sortOrder: 2,
    },
    {
      name: "Paket Hampers Kopi & Mug",
      slug: "paket-hampers-kopi-mug",
      description:
        "Set kado eksklusif berisi mug keramik artisan dan kopi arabika Gayo 200gr.",
      price: 175000,
      stock: 15,
      category: "Hampers",
      imageUrl:
        "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80",
      badge: "Edisi Terbatas",
      sortOrder: 3,
    },
  ];

  for (const prod of store2Products) {
    await prisma.product.upsert({
      where: { storeId_slug: { storeId: store2.id, slug: prod.slug } },
      update: {},
      create: {
        storeId: store2.id,
        ...prod,
      },
    });
  }

  // 5. Seed Sample Orders if none exist yet
  const existingOrderCount = await prisma.order.count();
  if (existingOrderCount === 0) {
    const firstProd = await prisma.product.findFirst({
      where: { storeId: store1.id },
    });
    const secondProd = await prisma.product.findFirst({
      where: { storeId: store2.id },
    });

    if (firstProd) {
      await prisma.order.create({
        data: {
          orderNumber: "HK-261207-DEMO1",
          storeId: store1.id,
          customerName: "Budi Santoso",
          customerEmail: "budi.santoso@example.com",
          customerPhone: "081299887766",
          shippingAddress: "Jl. Kemang Raya No. 18, Jakarta Selatan",
          notes: "Tolong pisahkan es batu",
          totalAmount: firstProd.price * 2,
          paymentMethod: PaymentMethod.QRIS,
          status: OrderStatus.COMPLETED,
          items: {
            create: [
              {
                productId: firstProd.id,
                quantity: 2,
                priceAtPurchase: firstProd.price,
              },
            ],
          },
        },
      });
    }

    if (secondProd) {
      await prisma.order.create({
        data: {
          orderNumber: "HK-261207-DEMO2",
          storeId: store2.id,
          customerName: "Nadia Putri",
          customerEmail: "nadia.putri@example.com",
          customerPhone: "081355443322",
          shippingAddress: "Jl. Dago Pakar No. 7, Bandung",
          notes: "Kemas rapi untuk kado",
          totalAmount: secondProd.price,
          paymentMethod: PaymentMethod.BANK_TRANSFER,
          status: OrderStatus.PAID,
          items: {
            create: [
              {
                productId: secondProd.id,
                quantity: 1,
                priceAtPurchase: secondProd.price,
              },
            ],
          },
        },
      });
    }
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

