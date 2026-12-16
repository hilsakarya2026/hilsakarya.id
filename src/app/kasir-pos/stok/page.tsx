import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirStokPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Kasir POS · Stok & Gudang"
        title="Stok Online & Toko Fisik Terpotong Otomatis dalam Satu Data"
        description="Tidak ada lagi cerita barang sudah habis di toko tapi masih terbeli di katalog online. Semua pergerakan stok tercatat rapi dan transparan."
        highlights={[
          {
            title: "Satu Stok untuk Semua Kanal",
            description:
              "Penjualan dari kasir POS maupun katalog online langsung memperbarui jumlah stok yang sama.",
          },
          {
            title: "Peringatan Stok Menipis",
            description:
              "Ketahui barang terlaris yang hampir habis sebelum kehilangan potensi penjualan.",
          },
          {
            title: "Riwayat Keluar-Masuk Barang",
            description:
              "Audit penambahan stok, penyesuaian opname, hingga retur barang dengan lebih tenang.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

