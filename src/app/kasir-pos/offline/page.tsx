import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirOfflinePage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Kasir POS · Offline-First"
        title="Internet Putus Saat Toko Ramai? Kasir Tetap Jalan Lancar"
        description="Dirancang khusus untuk kondisi jaringan di Indonesia. Aplikasi kasir hilsakarya.id menyimpan katalog dan antrean transaksi secara lokal tanpa menghentikan pelayanan."
        highlights={[
          {
            title: "Penyimpanan Lokal Andal",
            description:
              "Didukung database lokal browser/PWA agar kasir tetap responsif tanpa menunggu loading server.",
          },
          {
            title: "Sinkronisasi Otomatis",
            description:
              "Begitu Wi-Fi atau paket data menyala kembali, seluruh transaksi offline otomatis terunggah ke cloud.",
          },
          {
            title: "Tetap Bisa Cetak Struk",
            description:
              "Struk belanja tetap bisa dicetak langsung ke printer thermal meski perangkat sedang offline.",
          },
        ]}
        secondaryCtaLabel="Buka Layar Kasir"
        secondaryCtaHref="/pos"
      />
    </PublicPageShell>
  );
}

