import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function OtomasiWaPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Toko Online · Otomasi WA"
        title="Follow-Up & Konfirmasi Pesanan WhatsApp Lebih Cepat"
        description="Hemat waktu admin membalas pertanyaan berulang. Detail pesanan, total tagihan, dan informasi pembayaran langsung terformat otomatis."
        highlights={[
          {
            title: "Template Pesan Order Rapi",
            description:
              "Pelanggan tidak perlu mengetik ulang nama barang dan alamat — semuanya sudah tersusun otomatis.",
          },
          {
            title: "Konfirmasi Pembayaran 1-Klik",
            description:
              "Percepat proses validasi transfer atau QRIS langsung dari dashboard pesanan.",
          },
          {
            title: "Pengalaman Ramah Pembeli Indonesia",
            description:
              "Mempertahankan kenyamanan transaksi via WhatsApp sambil tetap menjaga pencatatan data yang akurat.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

