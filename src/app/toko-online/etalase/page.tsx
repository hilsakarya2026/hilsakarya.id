import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function EtalaseSubdomainPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Toko Online · Etalase Subdomain"
        title="Etalase Toko Online Profesional Siap Pakai dalam 2 Menit"
        description="Tampilkan katalog produk, kategori, promo, dan identitas warna brand Anda sendiri di satu halaman etalase yang mudah diingat pelanggan."
        highlights={[
          {
            title: "Link Toko Siap Bagikan",
            description:
              "Otomatis mendapatkan alamat etalase /s/nama-toko yang cocok dipasang di bio Instagram & TikTok.",
          },
          {
            title: "Dukungan Custom Domain (Pro)",
            description:
              "Ingin tampil lebih eksklusif? Hubungkan domain .com atau .id milik usaha Anda langsung dari dashboard.",
          },
          {
            title: "Status Verifikasi Resmi",
            description:
              "Lencana Verified membantu meningkatkan kepercayaan pembeli baru saat pertama kali membuka toko Anda.",
          },
        ]}
        secondaryCtaLabel="Lihat Etalase Aktif"
        secondaryCtaHref="/etalase"
      />
    </PublicPageShell>
  );
}

