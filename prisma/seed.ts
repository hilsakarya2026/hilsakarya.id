import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  PrismaClient,
  UserRole,
  WorkspaceMode,
  StorePlan,
  StoreLayoutStyle,
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  ShiftStatus,
} from "@prisma/client";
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

  // 2. Seed ADMIN users
  const adminPasswordHash = await bcrypt.hash("Admin123!", 12);
  await prisma.user.upsert({
    where: { email: "admin@platform.com" },
    update: {
      name: "Admin Platform HilsaKarya",
      role: UserRole.ADMIN,
      passwordHash: adminPasswordHash,
    },
    create: {
      name: "Admin Platform HilsaKarya",
      email: "admin@platform.com",
      role: UserRole.ADMIN,
      passwordHash: adminPasswordHash,
      emailVerified: new Date(),
    },
  });

  const masterPasswordHash = await bcrypt.hash("MasterHilsa2026!", 12);
  await prisma.user.upsert({
    where: { email: "master@hilsakarya.id" },
    update: {
      name: "Owner Admin HilsaKarya",
      role: UserRole.ADMIN,
      passwordHash: masterPasswordHash,
    },
    create: {
      name: "Owner Admin HilsaKarya",
      email: "master@hilsakarya.id",
      role: UserRole.ADMIN,
      passwordHash: masterPasswordHash,
      emailVerified: new Date(),
    },
  });

  // 3. Seed Demo MERCHANT 1: Kedai Segar Nusantara (HYBRID + PRO)
  const owner1PasswordHash = await bcrypt.hash("Merchant123!", 12);
  const owner1 = await prisma.user.upsert({
    where: { email: "boba@hilsakarya.id" },
    update: {
      name: "Raka Pratama",
      role: UserRole.MERCHANT,
      passwordHash: owner1PasswordHash,
    },
    create: {
      name: "Raka Pratama",
      email: "boba@hilsakarya.id",
      role: UserRole.MERCHANT,
      passwordHash: owner1PasswordHash,
      emailVerified: new Date(),
    },
  });

  const store1 = await prisma.store.upsert({
    where: { ownerId: owner1.id },
    update: {
      workspaceMode: WorkspaceMode.HYBRID,
      plan: StorePlan.PRO,
      isPublished: true,
      isStorefrontPublic: true,
    },
    create: {
      ownerId: owner1.id,
      name: "Kedai Segar Nusantara",
      slug: "kedai-segar-nusantara",
      bio: "Es krim lembut, boba brown sugar, dan teh buah segar pilihan setiap hari. Pesan instan tanpa antre!",
      logoUrl:
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80",
      bannerUrl:
        "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80",
      themeColor: "#F07418",
      layoutStyle: StoreLayoutStyle.LINK_BIO_MOBILE,
      workspaceMode: WorkspaceMode.HYBRID,
      plan: StorePlan.PRO,
      isPublished: true,
      isStorefrontPublic: true,
      isVerified: true,
      isActive: true,
      whatsappNumber: "6281234567890",
    },
  });

  // Seed STAFF cashier for store1
  const staffPasswordHash = await bcrypt.hash("Kasir123!", 12);
  await prisma.user.upsert({
    where: { email: "kasir@hilsakarya.id" },
    update: {
      name: "Kasir Kedai Segar",
      role: UserRole.STAFF,
      staffStoreId: store1.id,
      passwordHash: staffPasswordHash,
    },
    create: {
      name: "Kasir Kedai Segar",
      email: "kasir@hilsakarya.id",
      role: UserRole.STAFF,
      staffStoreId: store1.id,
      passwordHash: staffPasswordHash,
      emailVerified: new Date(),
    },
  });

  const store1Products = [
    {
      name: "Boba Sundae Signature",
      slug: "boba-sundae-signature",
      sku: "KSN-001",
      barcode: "8991001000011",
      rackLocation: "Rak A1 - Dingin",
      description:
        "Es krim vanila lembut dengan topping boba brown sugar hangat dan saus karamel khas.",
      costPrice: 9500,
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
      sku: "KSN-002",
      barcode: "8991001000028",
      rackLocation: "Rak B1 - Minuman",
      description:
        "Perasan lemon segar ukuran jumbo dengan es kristal dingin yang menyegarkan hari Anda.",
      costPrice: 5500,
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
      sku: "KSN-003",
      barcode: "8991001000035",
      rackLocation: "Rak B2 - Milk Tea",
      description:
        "Perpaduan teh hijau Uji Jepang autentik dan susu segar creamy dengan pilihan level gula.",
      costPrice: 11000,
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
      sku: "KSN-004",
      barcode: "8991001000042",
      rackLocation: "Etalase Promo",
      description:
        "Paket hemat 4 cup pilihan menu favorit untuk dinikmati bersama teman dan keluarga.",
      costPrice: 32000,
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
      update: {
        sku: prod.sku,
        barcode: prod.barcode,
        rackLocation: prod.rackLocation,
        costPrice: prod.costPrice,
      },
      create: {
        storeId: store1.id,
        ...prod,
      },
    });
  }

  // 4. Seed Demo MERCHANT 2: Kriya Lokal Studio
  const owner2PasswordHash = await bcrypt.hash("Merchant123!", 12);
  const owner2 = await prisma.user.upsert({
    where: { email: "kriya@hilsakarya.id" },
    update: {
      name: "Siti Aminah",
      role: UserRole.MERCHANT,
      passwordHash: owner2PasswordHash,
    },
    create: {
      name: "Siti Aminah",
      email: "kriya@hilsakarya.id",
      role: UserRole.MERCHANT,
      passwordHash: owner2PasswordHash,
      emailVerified: new Date(),
    },
  });

  const store2 = await prisma.store.upsert({
    where: { ownerId: owner2.id },
    update: {
      workspaceMode: WorkspaceMode.STOREFRONT,
      isPublished: true,
      isStorefrontPublic: true,
    },
    create: {
      ownerId: owner2.id,
      name: "Kriya Lokal Studio",
      slug: "kriya-lokal-studio",
      bio: "Merchandise harian, tumbler stainless, dan totebag kanvas desain eksklusif karya anak bangsa.",
      logoUrl:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
      bannerUrl:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      themeColor: "#102850",
      layoutStyle: StoreLayoutStyle.RETAIL_GRID,
      workspaceMode: WorkspaceMode.STOREFRONT,
      plan: StorePlan.FREE,
      isPublished: true,
      isStorefrontPublic: true,
      isVerified: true,
      isActive: true,
      whatsappNumber: "6289876543210",
    },
  });

  const store2Products = [
    {
      name: "Tumbler Thermal Merah 500ml",
      slug: "tumbler-thermal-merah-500ml",
      sku: "KLS-101",
      barcode: "8992002000101",
      rackLocation: "Rak Display C1",
      description:
        "Botol minum stainless steel tahan panas dan dingin hingga 12 jam dengan finishing matte.",
      costPrice: 75000,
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
      sku: "KLS-102",
      barcode: "8992002000102",
      rackLocation: "Rak Display C2",
      description:
        "Tas belanja kanvas tebal 12oz dengan saku laptop internal dan jahitan ganda yang kuat.",
      costPrice: 48000,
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
      sku: "KLS-103",
      barcode: "8992002000103",
      rackLocation: "Rak Eksklusif D1",
      description:
        "Set kado eksklusif berisi mug keramik artisan dan kopi arabika Gayo 200gr.",
      costPrice: 110000,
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
      update: {
        sku: prod.sku,
        barcode: prod.barcode,
        rackLocation: prod.rackLocation,
        costPrice: prod.costPrice,
      },
      create: {
        storeId: store2.id,
        ...prod,
      },
    });
  }

  // 5. Seed Sample Orders, Expenses, and Open CashShift if none exist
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
          orderCode: "HK-20261209-DEMO1",
          storeId: store1.id,
          channel: OrderChannel.POS,
          customerName: "Budi Santoso",
          customerPhone: "081299887766",
          totalAmount: firstProd.price * 2,
          cashReceived: 50000,
          changeAmount: 50000 - firstProd.price * 2,
          paymentMethod: PaymentMethod.CASH,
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
          orderCode: "HK-20261209-DEMO2",
          storeId: store2.id,
          channel: OrderChannel.ONLINE,
          customerName: "Nadia Putri",
          customerEmail: "nadia.putri@example.com",
          customerPhone: "081355443322",
          shippingAddress: "Jl. Dago Pakar No. 7, Bandung",
          notes: "Kemas rapi untuk kado",
          totalAmount: secondProd.price,
          paymentMethod: PaymentMethod.TRANSFER,
          status: OrderStatus.PENDING_PAYMENT,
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

  const existingExpenseCount = await prisma.expense.count();
  if (existingExpenseCount === 0) {
    await prisma.expense.create({
      data: {
        storeId: store1.id,
        title: "Pembelian Es Kristal & Susu Harian",
        category: "Bahan Baku",
        amount: 185000,
        notes: "Restock pagi",
      },
    });
  }

  const existingShiftCount = await prisma.cashShift.count();
  if (existingShiftCount === 0) {
    await prisma.cashShift.create({
      data: {
        storeId: store1.id,
        cashierId: owner1.id,
        openingCash: 300000,
        cashSales: 36000,
        status: ShiftStatus.OPEN,
        notes: "Shift Pagi",
      },
    });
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
