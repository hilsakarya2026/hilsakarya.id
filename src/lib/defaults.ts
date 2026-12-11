export interface LandingStat {
  label: string;
  value: string;
}

export interface PromoCard {
  badge: string;
  title: string;
  description: string;
}

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export interface LandingConfigData {
  id: string;
  platformName: string;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string | null;
  heroCtaText: string;
  heroSecondaryCtaText: string;
  statsJson: LandingStat[];
  promoCardsJson: PromoCard[];
  aboutTitle: string;
  aboutDescription: string;
  aboutImageUrl: string | null;
  howItWorksJson: HowItWorksStep[];
  hotline: string;
  operationalHours: string;
  headOfficeAddress: string;
  officialStatementTitle: string;
  officialStatementBody: string;
  whatsappUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  footerDescription: string;
  copyrightText: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export const DEFAULT_LANDING_CONFIG: LandingConfigData = {
  id: "main",
  platformName: "hilsakarya.id",
  logoUrl: "/logo-hilsakarya.png",
  primaryColor: "#102850",
  secondaryColor: "#FFFFFF",
  heroTitle: "Jualan Online & Kasir Toko dalam Satu Aplikasi",
  heroSubtitle:
    "Buat katalog toko online yang rapi untuk dibagikan ke pelanggan, sekaligus kelola kasir harian di toko. Tetap lancar dipakai walau internet mati, lengkap dengan scan barcode, catatan stok, checkout WhatsApp, dan rekap untung-rugi otomatis.",
  heroImageUrl:
    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
  heroCtaText: "Mulai Gratis Sekarang",
  heroSecondaryCtaText: "Lihat Contoh Toko",
  statsJson: [
    { label: "Sinkronisasi Data", value: "Real-Time" },
    { label: "Kasir Lapangan", value: "Tetap Jalan Offline" },
    { label: "Laporan Usaha", value: "Otomatis" },
    { label: "Biaya Mulai", value: "Gratis" },
  ],
  promoCardsJson: [
    {
      badge: "Toko Online",
      title: "Katalog Rapi & Pesan via WhatsApp",
      description:
        "Bagikan 1 link toko ke Instagram, TikTok, atau WhatsApp. Pelanggan tinggal pilih barang, nota pesanan langsung masuk ke WhatsApp Anda.",
    },
    {
      badge: "Kasir Toko",
      title: "Kasir Cepat & Tetap Jalan Tanpa Sinyal",
      description:
        "Scan barcode pakai kamera HP atau scanner USB, hitung kembalian otomatis, cetak struk, dan transaksi tetap tersimpan walau internet putus.",
    },
    {
      badge: "Stok & Keuangan",
      title: "Stok Terpantau & Untung-Rugi Jelas",
      description:
        "Penjualan online dan kasir langsung tergabung otomatis. Pantau stok menipis, catat pengeluaran harian, dan lihat laba bersih kapan saja.",
    },
  ],
  aboutTitle: "Solusi Praktis untuk UMKM & Pemilik Toko Modern",
  aboutDescription:
    "hilsakarya.id lahir dari kebutuhan nyata pelaku usaha lokal yang ingin pencatatan toko lebih rapi tanpa ribet. Baik untuk kedai minuman, warung modern, kuliner rumahan, maupun toko retail — Anda bisa mengelola etalase online, kasir di tempat, stok barang, hingga arus kas harian dari satu tempat yang ringan dan mudah dipahami.",
  aboutImageUrl:
    "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1000&q=80",
  howItWorksJson: [
    {
      step: "01",
      title: "Pilih Cara Jualan Anda",
      description:
        "Daftar akun lalu pilih kebutuhan usaha Anda: khusus Toko Online, khusus Kasir Toko, atau Keduanya sekaligus.",
    },
    {
      step: "02",
      title: "Masukkan Produk & Harga",
      description:
        "Tambahkan nama produk, foto, harga modal, harga jual, stok, dan barcode. Bisa langsung dicetak menjadi stiker label harga.",
    },
    {
      step: "03",
      title: "Siap Jualan & Pantau Hasilnya",
      description:
        "Bagikan link toko ke pelanggan atau mulai transaksi di layar kasir. Stok berkurang otomatis dan laporan penjualan langsung tercatat.",
    },
  ],
  hotline: "0895710924080",
  operationalHours: "Senin – Minggu, 08.00 – 21.00 WIB",
  headOfficeAddress:
    "Jl. Gardu Seri, Kp. Bojong Galeuh RT 002 / RW 009, Desa Cimanggu I, Kecamatan Cibungbulang, Kabupaten Bogor",
  officialStatementTitle: "Pernyataan Resmi & Pemberitahuan Anti-Penipuan",
  officialStatementBody:
    "Demi menjaga keamanan dan kenyamanan seluruh mitra toko serta pelanggan, hilsakarya.id group menegaskan bahwa seluruh layanan pendaftaran toko, aktivasi kasir digital, verifikasi akun resmi, dan dukungan pelanggan hanya dilakukan melalui situs resmi serta hotline terverifikasi kami.",
  whatsappUrl: "https://wa.me/62895710924080",
  instagramUrl: "https://instagram.com/hilsakarya.id",
  tiktokUrl: "https://tiktok.com/@hilsakarya.id",
  footerDescription:
    "Aplikasi Toko Online dan Kasir Digital terpadu untuk membantu UMKM dan pemilik toko di Indonesia berjualan lebih rapi, cepat, dan terukur.",
  copyrightText:
    "© 2026 hilsakarya.id group. Seluruh hak cipta dilindungi.",
  maintenanceMode: false,
  maintenanceMessage:
    "Sistem hilsakarya.id sedang menjalani pemeliharaan terjadwal untuk peningkatan kecepatan & kualitas layanan. Kami akan segera kembali online.",
};

export function normalizeLandingConfig(
  raw: Partial<Record<keyof LandingConfigData, unknown>> | null | undefined
): LandingConfigData {
  if (!raw) return DEFAULT_LANDING_CONFIG;

  const statsJson = Array.isArray(raw.statsJson)
    ? (raw.statsJson as LandingStat[])
    : DEFAULT_LANDING_CONFIG.statsJson;

  const promoCardsJson = Array.isArray(raw.promoCardsJson)
    ? (raw.promoCardsJson as PromoCard[])
    : DEFAULT_LANDING_CONFIG.promoCardsJson;

  const howItWorksJson = Array.isArray(raw.howItWorksJson)
    ? (raw.howItWorksJson as HowItWorksStep[])
    : DEFAULT_LANDING_CONFIG.howItWorksJson;

  return {
    id: typeof raw.id === "string" ? raw.id : DEFAULT_LANDING_CONFIG.id,
    platformName:
      typeof raw.platformName === "string" && raw.platformName.trim()
        ? raw.platformName
        : DEFAULT_LANDING_CONFIG.platformName,
    logoUrl: typeof raw.logoUrl === "string" ? raw.logoUrl : null,
    primaryColor:
      typeof raw.primaryColor === "string" && raw.primaryColor.trim()
        ? raw.primaryColor
        : DEFAULT_LANDING_CONFIG.primaryColor,
    secondaryColor:
      typeof raw.secondaryColor === "string" && raw.secondaryColor.trim()
        ? raw.secondaryColor
        : DEFAULT_LANDING_CONFIG.secondaryColor,
    heroTitle:
      typeof raw.heroTitle === "string" && raw.heroTitle.trim()
        ? raw.heroTitle
        : DEFAULT_LANDING_CONFIG.heroTitle,
    heroSubtitle:
      typeof raw.heroSubtitle === "string" && raw.heroSubtitle.trim()
        ? raw.heroSubtitle
        : DEFAULT_LANDING_CONFIG.heroSubtitle,
    heroImageUrl:
      typeof raw.heroImageUrl === "string"
        ? raw.heroImageUrl
        : DEFAULT_LANDING_CONFIG.heroImageUrl,
    heroCtaText:
      typeof raw.heroCtaText === "string" && raw.heroCtaText.trim()
        ? raw.heroCtaText
        : DEFAULT_LANDING_CONFIG.heroCtaText,
    heroSecondaryCtaText:
      typeof raw.heroSecondaryCtaText === "string" && raw.heroSecondaryCtaText.trim()
        ? raw.heroSecondaryCtaText
        : DEFAULT_LANDING_CONFIG.heroSecondaryCtaText,
    statsJson,
    promoCardsJson,
    aboutTitle:
      typeof raw.aboutTitle === "string" && raw.aboutTitle.trim()
        ? raw.aboutTitle
        : DEFAULT_LANDING_CONFIG.aboutTitle,
    aboutDescription:
      typeof raw.aboutDescription === "string" && raw.aboutDescription.trim()
        ? raw.aboutDescription
        : DEFAULT_LANDING_CONFIG.aboutDescription,
    aboutImageUrl:
      typeof raw.aboutImageUrl === "string"
        ? raw.aboutImageUrl
        : DEFAULT_LANDING_CONFIG.aboutImageUrl,
    howItWorksJson,
    hotline:
      typeof raw.hotline === "string" && raw.hotline.trim()
        ? raw.hotline
        : DEFAULT_LANDING_CONFIG.hotline,
    operationalHours:
      typeof raw.operationalHours === "string" && raw.operationalHours.trim()
        ? raw.operationalHours
        : DEFAULT_LANDING_CONFIG.operationalHours,
    headOfficeAddress:
      typeof raw.headOfficeAddress === "string" && raw.headOfficeAddress.trim()
        ? raw.headOfficeAddress
        : DEFAULT_LANDING_CONFIG.headOfficeAddress,
    officialStatementTitle:
      typeof raw.officialStatementTitle === "string" &&
      raw.officialStatementTitle.trim()
        ? raw.officialStatementTitle
        : DEFAULT_LANDING_CONFIG.officialStatementTitle,
    officialStatementBody:
      typeof raw.officialStatementBody === "string" &&
      raw.officialStatementBody.trim()
        ? raw.officialStatementBody
        : DEFAULT_LANDING_CONFIG.officialStatementBody,
    whatsappUrl:
      typeof raw.whatsappUrl === "string" && raw.whatsappUrl.trim()
        ? raw.whatsappUrl
        : DEFAULT_LANDING_CONFIG.whatsappUrl,
    instagramUrl:
      typeof raw.instagramUrl === "string" && raw.instagramUrl.trim()
        ? raw.instagramUrl
        : DEFAULT_LANDING_CONFIG.instagramUrl,
    tiktokUrl:
      typeof raw.tiktokUrl === "string" && raw.tiktokUrl.trim()
        ? raw.tiktokUrl
        : DEFAULT_LANDING_CONFIG.tiktokUrl,
    footerDescription:
      typeof raw.footerDescription === "string" && raw.footerDescription.trim()
        ? raw.footerDescription
        : DEFAULT_LANDING_CONFIG.footerDescription,
    copyrightText:
      typeof raw.copyrightText === "string" && raw.copyrightText.trim()
        ? raw.copyrightText
        : DEFAULT_LANDING_CONFIG.copyrightText,
    maintenanceMode:
      typeof raw.maintenanceMode === "boolean"
        ? raw.maintenanceMode
        : DEFAULT_LANDING_CONFIG.maintenanceMode,
    maintenanceMessage:
      typeof raw.maintenanceMessage === "string" &&
      raw.maintenanceMessage.trim()
        ? raw.maintenanceMessage
        : DEFAULT_LANDING_CONFIG.maintenanceMessage,
  };
}

