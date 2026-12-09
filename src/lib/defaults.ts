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
  platformName: "HilsaKarya.id",
  logoUrl: "/logo-hilsakarya.png",
  primaryColor: "#102850",
  secondaryColor: "#FFFFFF",
  heroTitle: "Bangun Toko Online & Link-in-Bio Berkelas dalam 30 Detik",
  heroSubtitle:
    "Platform etalase digital terpercaya untuk UMKM, kreator, dan brand retail Indonesia. Kelola katalog produk, terima pesanan instan via QRIS & WhatsApp, dan tampil profesional di satu tautan.",
  heroImageUrl:
    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
  heroCtaText: "Buka Toko Online Gratis",
  heroSecondaryCtaText: "Lihat Contoh Toko",
  statsJson: [
    { label: "Toko Aktif Terdaftar", value: "10.000+" },
    { label: "Transaksi Sukses", value: "250.000+" },
    { label: "Provinsi Terjangkau", value: "34 Provinsi" },
    { label: "Biaya Pendaftaran", value: "Gratis" },
  ],
  promoCardsJson: [
    {
      badge: "0% Biaya Awal",
      title: "Langsung Jualan Tanpa Ribet",
      description:
        "Masuk dengan akun Google dan toko Anda otomatis aktif lengkap dengan katalog produk dan keranjang belanja.",
    },
    {
      badge: "Mobile-First",
      title: "Tampilan Link-in-Bio & Retail Grid",
      description:
        "Pilih layout ringkas untuk bio Instagram/TikTok atau mode grid retail penuh sesuai karakter brand Anda.",
    },
    {
      badge: "High Trust",
      title: "Lencana Verifikasi Resmi",
      description:
        "Tingkatkan kepercayaan pembeli dengan badge Verified Merchant resmi yang dikurasi langsung oleh tim platform.",
    },
  ],
  aboutTitle: "Standar Baru Etalase Digital Retail & Kreator Indonesia",
  aboutDescription:
    "HilsaKarya.id menghadirkan infrastruktur toko online berkecepatan tinggi dengan desain bersih bernuansa korporat-retail modern. Dari kedai minuman kekinian, kuliner rumahan, hingga brand fashion lokal, semua dapat memiliki etalase resmi yang rapi, aman, dan mudah dibagikan di seluruh media sosial.",
  aboutImageUrl:
    "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1000&q=80",
  howItWorksJson: [
    {
      step: "01",
      title: "Daftar 1-Klik dengan Google",
      description:
        "Login menggunakan Google OAuth atau email. Sistem otomatis membuat tautan toko unik Anda secara instan.",
    },
    {
      step: "02",
      title: "Atur Tema & Tambah Produk",
      description:
        "Sesuaikan warna brand, pilih gaya tampilan toko, unggah foto produk, stok, dan harga dalam hitungan menit.",
    },
    {
      step: "03",
      title: "Bagikan Link & Terima Pesanan",
      description:
        "Pasang tautan /s/nama-toko di bio media sosial dan pantau seluruh pesanan masuk dari dashboard merchant.",
    },
  ],
  hotline: "0895710924080",
  operationalHours: "Senin – Minggu, 08.00 – 21.00 WIB",
  headOfficeAddress:
    "Gedung HilsaKarya Tower Lt. 12, Jl. Jenderal Sudirman Kav. 52–53, Kebayoran Baru, Jakarta Selatan 12190",
  officialStatementTitle: "Pernyataan Resmi & Pemberitahuan Anti-Penipuan",
  officialStatementBody:
    "Demi menjaga keamanan dan kenyamanan seluruh mitra merchant serta pelanggan di Indonesia, HilsaKarya Group menegaskan bahwa seluruh layanan pendaftaran toko online, aktivasi Kasir POS, verifikasi akun resmi, dan dukungan pelanggan hanya dilakukan melalui situs resmi hilsakarya.id serta hotline terverifikasi kami.",
  whatsappUrl: "https://wa.me/62895710924080",
  instagramUrl: "https://instagram.com/hilsakarya.id",
  tiktokUrl: "https://tiktok.com/@hilsakarya.id",
  footerDescription:
    "Platform SaaS toko online dan link-in-bio storefront berstandar korporat-retail untuk mendorong pertumbuhan UMKM dan brand lokal Indonesia.",
  copyrightText:
    "© 2026 PT Hilsa Karya Digital Nusantara. Seluruh hak cipta dilindungi.",
  maintenanceMode: false,
  maintenanceMessage:
    "Sistem HilsaKarya.id sedang menjalani pemeliharaan terjadwal untuk peningkatan kecepatan & kualitas layanan. Kami akan segera kembali online.",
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

