import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirPosPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Ekosistem Kasir POS"
        title="Kasir Toko Cepat, Offline-First & Langsung Sinkron"
        description="Layani antrean pelanggan di toko dengan percaya diri. Tetap bisa transaksi dan cetak struk walau internet mati, lengkap dengan scan barcode dan laporan laba."
        highlights={[
          {
            title: "Kasir Offline-First",
            description:
              "Semua transaksi tersimpan aman secara lokal di perangkat dan otomatis sinkron saat internet tersambung kembali.",
          },
          {
            title: "Scan Barcode & Cetak Struk",
            description:
              "Gunakan kamera HP atau scanner USB/Bluetooth untuk transaksi super cepat di meja kasir.",
          },
          {
            title: "Pairing Perangkat & PIN Kasir",
            description:
              "Hubungkan tablet/HP khusus kasir dengan layar kunci PIN staf agar operasional cabang tetap aman.",
          },
        ]}
        primaryCtaLabel="Coba Kasir POS Gratis"
        primaryCtaHref="/register"
        secondaryCtaLabel="Buka Aplikasi Kasir"
        secondaryCtaHref="/pos"
      />
    </PublicPageShell>
  );
}

