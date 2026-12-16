import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function LogistikCodPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Toko Online · Logistik & COD"
        title="Pengiriman Fleksibel, Kurir Lokal hingga COD"
        description="Atur opsi pengiriman sesuai karakter usaha Anda — ambil di toko, kurir lokal/ojek, ekspedisi reguler, hingga bayar di tempat (COD)."
        highlights={[
          {
            title: "Dukung Ambil di Toko & Kurir Lokal",
            description:
              "Cocok untuk kedai kuliner, warung modern, dan retail sekitar yang melayani pengiriman cepat.",
          },
          {
            title: "Pencatatan Resi & Status Kirim",
            description:
              "Catat nomor resi di dashboard agar pelanggan selalu mendapatkan update pengiriman terbaru.",
          },
          {
            title: "Opsi COD Terkontrol",
            description:
              "Aktifkan atau nonaktifkan pembayaran COD kapan saja sesuai kebijakan toko Anda.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

