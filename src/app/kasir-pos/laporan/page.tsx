import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirLaporanPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Kasir POS · Laporan Laba"
        title="Tahu Untung Bersih Hari Ini Tanpa Lembur Rekap Nota"
        description="Catat harga modal (HPP) dan pengeluaran harian di satu tempat. hilsakarya.id menyajikan ringkasan omzet, produk terlaris, hingga estimasi laba bersih otomatis."
        highlights={[
          {
            title: "Gabungan Online & Kasir",
            description:
              "Lihat performa total usaha Anda tanpa perlu menggabungkan file spreadsheet secara manual.",
          },
          {
            title: "Pencatatan Modal & Pengeluaran",
            description:
              "Catat biaya listrik, bahan baku, atau belanja operasional harian agar hitungan laba lebih akurat.",
          },
          {
            title: "Pantau dari HP Kapan Saja",
            description:
              "Pemilik usaha tetap bisa memantau omzet toko secara real-time walau sedang di luar kota.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

