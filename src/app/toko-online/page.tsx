import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function TokoOnlinePage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Ekosistem Toko Online"
        title="Jualan Online Lebih Cepat dengan Katalog & Form Order Rapi"
        description="Bagikan satu link toko ke Instagram, TikTok, dan WhatsApp. Pelanggan pilih produk tanpa antre balas chat, pesanan langsung tercatat rapi di dashboard."
        highlights={[
          {
            title: "Form Order 1-Halaman",
            description:
              "Alur pemesanan ringkas dan ringan dibuka dari HP pelanggan untuk memaksimalkan konversi.",
          },
          {
            title: "Etalase Subdomain & Custom Domain",
            description:
              "Tampil profesional dengan link khusus /s/nama-toko atau hubungkan domain pribadi bisnis Anda.",
          },
          {
            title: "Terhubung Stok & Kasir Otomatis",
            description:
              "Setiap pesanan online otomatis memotong stok yang sama dengan kasir fisik di toko Anda.",
          },
        ]}
        primaryCtaLabel="Buat Toko Online Gratis"
        primaryCtaHref="/register"
        secondaryCtaLabel="Lihat Contoh Etalase"
        secondaryCtaHref="/etalase"
      />
    </PublicPageShell>
  );
}

