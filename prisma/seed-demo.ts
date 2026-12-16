import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  ShiftStatus,
  StoreLayoutStyle,
  StorePlan,
  UserRole,
  WorkspaceMode,
} from "@prisma/client";
import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Membuat akun demo lengkap untuk hilsakarya.id...");

  // 1. Pastikan akun Master Admin tersedia
  const adminHash = await bcrypt.hash("MasterHilsa2026!", 10);
  await prisma.user.upsert({
    where: { email: "master@hilsakarya.id" },
    update: {
      name: "Master Admin HilsaKarya",
      role: UserRole.ADMIN,
      passwordHash: adminHash,
    },
    create: {
      name: "Master Admin HilsaKarya",
      email: "master@hilsakarya.id",
      role: UserRole.ADMIN,
      passwordHash: adminHash,
      emailVerified: new Date(),
    },
  });

  // 2. Akun Demo Pemilik Toko (MERCHANT - Paket BUSINESS)
  const merchantHash = await bcrypt.hash("DemoHilsa2026!", 10);
  const demoOwner = await prisma.user.upsert({
    where: { email: "demo@hilsakarya.id" },
    update: {
      name: "Aldy Demo (Owner)",
      phone: "6281234567890",
      role: UserRole.MERCHANT,
      passwordHash: merchantHash,
    },
    create: {
      name: "Aldy Demo (Owner)",
      email: "demo@hilsakarya.id",
      phone: "6281234567890",
      role: UserRole.MERCHANT,
      passwordHash: merchantHash,
      emailVerified: new Date(),
    },
  });

  const demoStore = await prisma.store.upsert({
    where: { ownerId: demoOwner.id },
    update: {
      name: "Hilsa Karya Store (Demo)",
      slug: "toko-demo-hilsa",
      category: "Fashion & Lifestyle",
      bio: "Etalase demo resmi hilsakarya.id — cek ongkir otomatis, kupon promo, varian produk, order bump, dan kasir POS offline-first.",
      themeColor: "#102850",
      layoutStyle: StoreLayoutStyle.RETAIL_GRID,
      workspaceMode: WorkspaceMode.HYBRID,
      plan: StorePlan.PRO,
      planExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isVerified: true,
      isActive: true,
      isPublished: true,
      isStorefrontPublic: true,
      whatsappNumber: "6281234567890",
      originCity: "Bogor",
      originPostalCode: "16630",
      devicePairingCode: "HK-DEMO26",
      bankInfo: {
        bankName: "BCA",
        accountNumber: "7310294810",
        accountHolder: "PT Hilsa Karya Nusantara",
      },
      codConfig: {
        enabled: true,
        maxRadiusKm: 50,
        flatFee: 0,
        notes: "Bayar tunai langsung ke kurir saat paket tiba.",
      },
      paymentGatewayConfig: {
        provider: "MANUAL",
        enabled: true,
        isSandbox: true,
        enableQris: true,
        enableVa: true,
        enableEwallet: true,
        enableCod: true,
      },
      shippingConfig: {
        couriers: [
          "JNE",
          "J&T Express",
          "SAP Express",
          "Ninja Xpress",
          "ID Express",
          "SiCepat",
          "AnterAja",
        ],
        codFeePercent: 3,
        defaultFlatShipping: 15000,
      },
    },
    create: {
      ownerId: demoOwner.id,
      name: "Hilsa Karya Store (Demo)",
      slug: "toko-demo-hilsa",
      category: "Fashion & Lifestyle",
      bio: "Etalase demo resmi hilsakarya.id — cek ongkir otomatis, kupon promo, varian produk, order bump, dan kasir POS offline-first.",
      logoUrl: "/logo-mark.png",
      bannerUrl: "/hero-hilsakarya.jpg",
      themeColor: "#102850",
      layoutStyle: StoreLayoutStyle.RETAIL_GRID,
      workspaceMode: WorkspaceMode.HYBRID,
      plan: StorePlan.PRO,
      planExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isVerified: true,
      isActive: true,
      isPublished: true,
      isStorefrontPublic: true,
      whatsappNumber: "6281234567890",
      originCity: "Bogor",
      originPostalCode: "16630",
      devicePairingCode: "HK-DEMO26",
      bankInfo: {
        bankName: "BCA",
        accountNumber: "7310294810",
        accountHolder: "PT Hilsa Karya Nusantara",
      },
      codConfig: {
        enabled: true,
        maxRadiusKm: 50,
        flatFee: 0,
        notes: "Bayar tunai langsung ke kurir saat paket tiba.",
      },
      paymentGatewayConfig: {
        provider: "MANUAL",
        enabled: true,
        isSandbox: true,
        enableQris: true,
        enableVa: true,
        enableEwallet: true,
        enableCod: true,
      },
      shippingConfig: {
        couriers: [
          "JNE",
          "J&T Express",
          "SAP Express",
          "Ninja Xpress",
          "ID Express",
          "SiCepat",
          "AnterAja",
        ],
        codFeePercent: 3,
        defaultFlatShipping: 15000,
      },
    },
  });

  // 3. Akun Demo Staff Kasir POS
  const staffHash = await bcrypt.hash("KasirDemo2026!", 10);
  await prisma.user.upsert({
    where: { email: "kasirdemo@hilsakarya.id" },
    update: {
      name: "Dina Kasir (Demo POS)",
      role: UserRole.STAFF,
      staffStoreId: demoStore.id,
      passwordHash: staffHash,
    },
    create: {
      name: "Dina Kasir (Demo POS)",
      email: "kasirdemo@hilsakarya.id",
      role: UserRole.STAFF,
      staffStoreId: demoStore.id,
      passwordHash: staffHash,
      emailVerified: new Date(),
    },
  });

  // 4. Karyawan Kasir POS + PIN Lock Screen
  const pin1Hash = await bcrypt.hash("123456", 8);
  const pin2Hash = await bcrypt.hash("654321", 8);
  const cashier1 = await prisma.cashier.upsert({
    where: {
      storeId_username: { storeId: demoStore.id, username: "kasir1" },
    },
    update: { name: "Dina (Kasir Pagi)", pinHash: pin1Hash, isActive: true },
    create: {
      storeId: demoStore.id,
      name: "Dina (Kasir Pagi)",
      username: "kasir1",
      pinHash: pin1Hash,
      isActive: true,
      permissions: {
        canStockOpname: true,
        canPrintBarcode: true,
        canManageShifts: true,
      },
    },
  });

  await prisma.cashier.upsert({
    where: {
      storeId_username: { storeId: demoStore.id, username: "kasir2" },
    },
    update: { name: "Reza (Kasir Sore)", pinHash: pin2Hash, isActive: true },
    create: {
      storeId: demoStore.id,
      name: "Reza (Kasir Sore)",
      username: "kasir2",
      pinHash: pin2Hash,
      isActive: true,
      permissions: {
        canStockOpname: false,
        canPrintBarcode: true,
        canManageShifts: true,
      },
    },
  });

  // 5. Tim CS Rotator
  let csRina = await prisma.csAgent.findFirst({
    where: { storeId: demoStore.id, name: "CS Rina" },
  });
  if (!csRina) {
    csRina = await prisma.csAgent.create({
      data: {
        storeId: demoStore.id,
        name: "CS Rina",
        whatsappNumber: "6281200011122",
        weight: 2,
        assignedCount: 4,
        isActive: true,
      },
    });
  }

  let csBudi = await prisma.csAgent.findFirst({
    where: { storeId: demoStore.id, name: "CS Budi" },
  });
  if (!csBudi) {
    csBudi = await prisma.csAgent.create({
      data: {
        storeId: demoStore.id,
        name: "CS Budi",
        whatsappNumber: "6281300022233",
        weight: 1,
        assignedCount: 2,
        isActive: true,
      },
    });
  }

  // 6. Produk Katalog Demo (lengkap dengan HPP, harga coret, barcode, SKU, berat)
  const prodData = [
    {
      name: "Jaket Coach Nusantara Navy",
      slug: "jaket-coach-nusantara-navy",
      sku: "HKD-001",
      barcode: "8995001000018",
      rackLocation: "Rak A1",
      description:
        "Jaket coach anti-angin bahan taslan premium, ringan, nyaman dipakai harian maupun berkendara.",
      costPrice: 115000,
      price: 229000,
      compareAtPrice: 299000,
      weightGrams: 450,
      stock: 42,
      category: "Outerwear",
      imageUrl:
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
      badge: "Best Seller",
      sortOrder: 1,
    },
    {
      name: "Kaos Katun Combed 24s Karya",
      slug: "kaos-katun-combed-24s-karya",
      sku: "HKD-002",
      barcode: "8995001000025",
      rackLocation: "Rak A2",
      description:
        "Kaos katun combed 24s adem menyerap keringat dengan sablon plastisol tahan cuci.",
      costPrice: 48000,
      price: 119000,
      compareAtPrice: 149000,
      weightGrams: 250,
      stock: 80,
      category: "Atasan",
      imageUrl:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
      badge: "Favorit",
      sortOrder: 2,
    },
    {
      name: "Tumbler Vacuum Stainless 600ml",
      slug: "tumbler-vacuum-stainless-600ml",
      sku: "HKD-003",
      barcode: "8995001000032",
      rackLocation: "Rak B1",
      description:
        "Tumbler insulated tahan dingin 18 jam dan panas 12 jam, anti bocor untuk kerja dan traveling.",
      costPrice: 68000,
      price: 145000,
      compareAtPrice: 189000,
      weightGrams: 350,
      stock: 35,
      category: "Aksesoris",
      imageUrl:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
      badge: "Promo",
      sortOrder: 3,
    },
    {
      name: "Totebag Kanvas Tebal Hilsa",
      slug: "totebag-kanvas-tebal-hilsa",
      sku: "HKD-004",
      barcode: "8995001000049",
      rackLocation: "Rak B2",
      description:
        "Totebag kanvas marsoto tebal muat laptop 15 inci dengan resleting dan kantong dalam.",
      costPrice: 38000,
      price: 89000,
      compareAtPrice: 115000,
      weightGrams: 300,
      stock: 4, // sengaja <= 5 untuk demo notifikasi stok menipis
      category: "Tas",
      imageUrl:
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
      badge: "Stok Terbatas",
      sortOrder: 4,
    },
  ];

  const createdProducts = [];
  for (const p of prodData) {
    const upserted = await prisma.product.upsert({
      where: { storeId_slug: { storeId: demoStore.id, slug: p.slug } },
      update: {
        price: p.price,
        costPrice: p.costPrice,
        compareAtPrice: p.compareAtPrice,
        weightGrams: p.weightGrams,
        sku: p.sku,
        barcode: p.barcode,
        rackLocation: p.rackLocation,
      },
      create: {
        storeId: demoStore.id,
        ...p,
      },
    });
    createdProducts.push(upserted);
  }

  const [prodJaket, prodKaos, prodTumbler, prodTotebag] = createdProducts;

  // Pasang Order Bump pada Jaket -> tambah Totebag harga spesial Rp 59.000
  if (prodJaket && prodTotebag) {
    await prisma.product.update({
      where: { id: prodJaket.id },
      data: {
        bumpProductId: prodTotebag.id,
        bumpDiscountPrice: 59000,
      },
    });
  }

  // 7. ThemeConfig Lengkap: Paket BUSINESS, Kupon, Varian Produk, A/B Test, Reseller, Automasi WA/Email
  const nowIso = new Date().toISOString();
  await prisma.store.update({
    where: { id: demoStore.id },
    data: {
      themeConfig: {
        subscriptionTier: "business",
        subscriptionCycle: "YEARLY",
        subscriptionStatus: "ACTIVE",
        coupons: [
          {
            id: "cpn-demo-15",
            code: "DISKON15",
            type: "PERCENT",
            value: 15,
            minOrderAmount: 100000,
            maxUses: 200,
            usedCount: 14,
            isActive: true,
            createdAt: nowIso,
          },
          {
            id: "cpn-demo-20k",
            code: "HEMAT20K",
            type: "FIXED",
            value: 20000,
            minOrderAmount: 150000,
            maxUses: 100,
            usedCount: 8,
            isActive: true,
            createdAt: nowIso,
          },
        ],
        productVariants: {
          [prodJaket.id]: [
            { label: "Ukuran", options: ["M", "L", "XL", "XXL"] },
            { label: "Warna", options: ["Navy", "Hitam", "Army"] },
          ],
          [prodKaos.id]: [
            { label: "Ukuran", options: ["S", "M", "L", "XL"] },
            { label: "Warna", options: ["Navy", "Putih", "Oranye"] },
          ],
        },
        abTests: [
          {
            id: "ab-demo-jaket",
            name: "Uji Headline & CTA Jaket Coach",
            productId: prodJaket.id,
            productName: prodJaket.name,
            isActive: true,
            trafficSplitA: 50,
            variantA: {
              headline: "Jaket Coach Anti-Angin — Nyaman Dipakai Harian & Touring",
              ctaText: "Pesan Sekarang (Bisa COD)",
              badgeText: "Promo Hari Ini",
              views: 340,
              conversions: 28,
              revenue: 6412000,
            },
            variantB: {
              headline: "Diskon Spesial Jaket Coach Nusantara — Garansi Tukar Ukuran",
              ctaText: "Ambil Promo Sekarang →",
              badgeText: "Best Seller #1",
              views: 352,
              conversions: 41,
              revenue: 9389000,
            },
            createdAt: nowIso,
          },
        ],
        resellers: [
          {
            id: "res-demo-1",
            name: "Nadia Reseller Jakarta",
            phone: "6281211112222",
            code: "RESELLER1",
            commissionPercent: 10,
            isActive: true,
            createdAt: nowIso,
          },
          {
            id: "res-demo-2",
            name: "Mitra Bandung Fashion",
            phone: "6281322223333",
            code: "MITRABDG",
            commissionPercent: 12,
            isActive: true,
            createdAt: nowIso,
          },
        ],
        automationConfig: {
          enableWelcomeWa: true,
          enableFollowUpWa: true,
          enableUpsellWa: true,
          enableWelcomeEmail: true,
          welcomeWaTemplate:
            "Halo {{customer_name}}, terima kasih telah memesan di {{store_name}}! Kode pesanan: *{{order_code}}* senilai *{{total}}*.",
          followUpWaTemplate:
            "Halo {{customer_name}}, pesanan *{{order_code}}* Anda menunggu konfirmasi pembayaran. Balas pesan ini jika butuh bantuan ya!",
          upsellWaTemplate:
            "Halo {{customer_name}}, khusus pelanggan setia {{store_name}}, pakai kode *DISKON15* untuk potongan 15% di order berikutnya!",
        },
        customerNotes: {
          "6281288001122": {
            note: "Pelanggan loyal repeat order, prefer ekspedisi J&T",
            reminderDate: new Date(Date.now() + 7 * 86400000)
              .toISOString()
              .slice(0, 10),
          },
        },
      },
    },
  });

  // 8. Seed Pesanan Demo Realistis (Idempotent by orderCode)
  const demoOrders = [
    {
      orderCode: "HK-DEMO-0001",
      channel: OrderChannel.ONLINE,
      customerName: "Andi Wijaya",
      customerEmail: "andi.wijaya@example.com",
      customerPhone: "6281288001122",
      destinationCity: "Jakarta Selatan",
      shippingAddress: "Jl. Kemang Raya No. 18, Jakarta Selatan",
      courier: "J&T Express",
      shippingService: "EZ",
      trackingNumber: "JP8821904412",
      subtotalAmount: 458000,
      discountAmount: 20000,
      shippingCost: 18000,
      codFee: 0,
      totalAmount: 456000,
      paymentMethod: PaymentMethod.QRIS,
      paymentStatus: "PAID",
      status: OrderStatus.COMPLETED,
      isRts: false,
      csAgentId: csRina.id,
      notes: "[Varian: Ukuran=L, Warna=Navy] [REF:RESELLER1]",
      paidAt: new Date(Date.now() - 4 * 86400000),
      shippedAt: new Date(Date.now() - 3 * 86400000),
      deliveredAt: new Date(Date.now() - 1 * 86400000),
      items: [{ productId: prodJaket.id, quantity: 2, priceAtPurchase: 229000 }],
    },
    {
      orderCode: "HK-DEMO-0002",
      channel: OrderChannel.ONLINE,
      customerName: "Andi Wijaya",
      customerEmail: "andi.wijaya@example.com",
      customerPhone: "6281288001122",
      destinationCity: "Jakarta Selatan",
      shippingAddress: "Jl. Kemang Raya No. 18, Jakarta Selatan",
      courier: "JNE",
      shippingService: "REG",
      trackingNumber: "JNE0091283741",
      subtotalAmount: 264000,
      discountAmount: 0,
      shippingCost: 15000,
      codFee: 0,
      totalAmount: 279000,
      paymentMethod: PaymentMethod.TRANSFER,
      paymentStatus: "PAID",
      status: OrderStatus.SHIPPED,
      isRts: false,
      csAgentId: csRina.id,
      notes: "Repeat order untuk kado",
      paidAt: new Date(Date.now() - 2 * 86400000),
      shippedAt: new Date(Date.now() - 1 * 86400000),
      deliveredAt: null,
      items: [
        { productId: prodKaos.id, quantity: 1, priceAtPurchase: 119000 },
        { productId: prodTumbler.id, quantity: 1, priceAtPurchase: 145000 },
      ],
    },
    {
      orderCode: "HK-DEMO-0003",
      channel: OrderChannel.ONLINE,
      customerName: "Rina Kartika",
      customerEmail: "rina.kartika@example.com",
      customerPhone: "6281377665544",
      destinationCity: "Bandung",
      shippingAddress: "Jl. Braga No. 42, Bandung",
      courier: "SAP Express",
      shippingService: "REG",
      trackingNumber: null,
      subtotalAmount: 288000,
      discountAmount: 0,
      shippingCost: 14000,
      codFee: 8640,
      totalAmount: 310640,
      paymentMethod: PaymentMethod.COD,
      paymentStatus: "UNPAID",
      status: OrderStatus.CONFIRMED,
      isRts: false,
      csAgentId: csBudi.id,
      notes: "[REF:MITRABDG] Siap di-pickup kurir",
      paidAt: null,
      shippedAt: null,
      deliveredAt: null,
      items: [
        { productId: prodJaket.id, quantity: 1, priceAtPurchase: 229000 },
        { productId: prodTotebag.id, quantity: 1, priceAtPurchase: 59000 },
      ],
    },
    {
      orderCode: "HK-DEMO-0004",
      channel: OrderChannel.ONLINE,
      customerName: "Fajar Nugroho",
      customerEmail: "fajar.nugroho@example.com",
      customerPhone: "6285712349876",
      destinationCity: "Surabaya",
      shippingAddress: "Jl. Darmo Permai No. 9, Surabaya",
      courier: "ID Express",
      shippingService: "STD",
      trackingNumber: null,
      subtotalAmount: 238000,
      discountAmount: 0,
      shippingCost: 22000,
      codFee: 0,
      totalAmount: 260000,
      paymentMethod: PaymentMethod.TRANSFER,
      paymentStatus: "UNPAID",
      status: OrderStatus.PENDING_PAYMENT,
      isRts: false,
      csAgentId: csRina.id,
      notes: "Menunggu konfirmasi transfer BCA",
      paidAt: null,
      shippedAt: null,
      deliveredAt: null,
      items: [{ productId: prodKaos.id, quantity: 2, priceAtPurchase: 119000 }],
    },
    {
      orderCode: "HK-DEMO-0005",
      channel: OrderChannel.POS,
      customerName: "Pelanggan Kasir Toko",
      customerEmail: null,
      customerPhone: "6281900112233",
      destinationCity: "Bogor",
      shippingAddress: null,
      courier: null,
      shippingService: null,
      trackingNumber: null,
      subtotalAmount: 374000,
      discountAmount: 0,
      shippingCost: 0,
      codFee: 0,
      totalAmount: 374000,
      paymentMethod: PaymentMethod.CASH,
      paymentStatus: "PAID",
      status: OrderStatus.COMPLETED,
      isRts: false,
      csAgentId: null,
      cashierId: cashier1.id,
      cashReceived: 400000,
      changeAmount: 26000,
      notes: "Transaksi langsung Kasir POS",
      paidAt: new Date(Date.now() - 6 * 3600000),
      shippedAt: null,
      deliveredAt: new Date(Date.now() - 6 * 3600000),
      items: [
        { productId: prodJaket.id, quantity: 1, priceAtPurchase: 229000 },
        { productId: prodTumbler.id, quantity: 1, priceAtPurchase: 145000 },
      ],
    },
    {
      orderCode: "HK-DEMO-0006",
      channel: OrderChannel.ONLINE,
      customerName: "Bambang (Contoh RTS)",
      customerEmail: "bambang.rts@example.com",
      customerPhone: "6281544332211",
      destinationCity: "Semarang",
      shippingAddress: "Jl. Pemuda No. 55, Semarang",
      courier: "Ninja Xpress",
      shippingService: "STD",
      trackingNumber: "NJX77889911",
      subtotalAmount: 145000,
      discountAmount: 0,
      shippingCost: 19000,
      codFee: 4350,
      totalAmount: 168350,
      paymentMethod: PaymentMethod.COD,
      paymentStatus: "UNPAID",
      status: OrderStatus.CANCELLED,
      isRts: true,
      csAgentId: csBudi.id,
      notes: "Contoh paket RTS — otomatis dikecualikan dari omzet & laba bersih",
      paidAt: null,
      shippedAt: new Date(Date.now() - 5 * 86400000),
      deliveredAt: null,
      items: [{ productId: prodTumbler.id, quantity: 1, priceAtPurchase: 145000 }],
    },
  ];

  for (const ord of demoOrders) {
    const exists = await prisma.order.findUnique({
      where: { orderCode: ord.orderCode },
      select: { id: true },
    });
    if (!exists) {
      const { items, ...orderFields } = ord;
      await prisma.order.create({
        data: {
          ...orderFields,
          storeId: demoStore.id,
          items: { create: items },
        },
      });
    }
  }

  // 9. Pengeluaran & Iklan Demo
  const expCount = await prisma.expense.count({ where: { storeId: demoStore.id } });
  if (expCount === 0) {
    await prisma.expense.createMany({
      data: [
        {
          storeId: demoStore.id,
          title: "Iklan Meta Ads — Campaign Jaket Coach",
          category: "Biaya Iklan (Meta/TikTok Ads)",
          amount: 150000,
          notes: "ROAS 4.2x minggu ini",
        },
        {
          storeId: demoStore.id,
          title: "Polymailer, Bubble Wrap & Lakban",
          category: "Packaging",
          amount: 65000,
          notes: "Stok pengemasan bulanan",
        },
      ],
    });
  }

  // 10. 1 Pengajuan Pencairan Dana (PENDING) agar bisa langsung didemokan di Master Admin -> Pencairan Dana
  const payoutCount = await prisma.payoutRequest.count({
    where: { storeId: demoStore.id },
  });
  if (payoutCount === 0) {
    await prisma.payoutRequest.create({
      data: {
        storeId: demoStore.id,
        amount: 250000,
        bankName: "BCA",
        accountNumber: "7310294810",
        accountHolder: "PT Hilsa Karya Nusantara",
        status: "PENDING",
        notes: "Pencairan saldo mingguan (Demo)",
      },
    });
  }

  // 11. 1 Shift Kasir POS Terbuka
  const openShift = await prisma.cashShift.findFirst({
    where: { storeId: demoStore.id, status: ShiftStatus.OPEN },
  });
  if (!openShift) {
    await prisma.cashShift.create({
      data: {
        storeId: demoStore.id,
        cashierId: demoOwner.id,
        staffCashierId: cashier1.id,
        openingCash: 500000,
        cashSales: 374000,
        status: ShiftStatus.OPEN,
        notes: "Shift Pagi Demo POS",
      },
    });
  }

  console.log("Selesai! Akun demo hilsakarya.id siap digunakan.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Gagal seeding akun demo:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
