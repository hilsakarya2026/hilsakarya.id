import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirBarcodePage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Kasir POS · Scan Barcode"
        title="Scan Barcode Cepat & Cetak Label Harga Sendiri"
        description="Kurangi salah input harga saat toko sedang sibuk. Pindai barcode produk langsung dari kamera HP atau scanner USB, serta cetak stiker barcode untuk produk rumahan."
        highlights={[
          {
            title: "Kamera HP & Scanner USB",
            description:
              "Tanpa wajib beli alat mahal di awal — mulai dari kamera HP yang sudah ada, lalu upgrade kapan saja.",
          },
          {
            title: "Generator Barcode Otomatis",
            description:
              "Produk belum punya barcode pabrikan? Buat kode barcode unik dan cetak label harganya dari dashboard.",
          },
          {
            title: "Checkout Hitungan Detik",
            description:
              "Pindai barang, hitung kembalian otomatis, dan antrean kasir bergerak jauh lebih cepat.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

