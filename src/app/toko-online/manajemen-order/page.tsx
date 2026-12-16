import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function ManajemenOrderPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Toko Online · Manajemen Order"
        title="Kelola Semua Pesanan Masuk dari Satu Dashboard Rapi"
        description="Pantau status pembayaran, proses pengemasan, hingga pengiriman tanpa takut ada pesanan terlewat di tumpukan chat."
        highlights={[
          {
            title: "Status Pesanan Terstruktur",
            description:
              "Filter pesanan menunggu bayar, diproses, dikirim, hingga selesai dalam satu tampilan jelas.",
          },
          {
            title: "Halaman Lacak Pesanan",
            description:
              "Pelanggan bisa mengecek status pesanan secara mandiri lewat halaman pelacakan /lacak.",
          },
          {
            title: "Otomatis Masuk Laporan Penjualan",
            description:
              "Setiap order selesai langsung tercatat ke omzet dan laporan untung-rugi bulanan.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

