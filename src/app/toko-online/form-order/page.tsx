import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function FormOrderPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Toko Online · Form Order Cepat"
        title="Form Order Cepat Tanpa Ribet Rekap Chat Manual"
        description="Ubah pengunjung dari media sosial menjadi pesanan terstruktur hanya dalam beberapa ketukan. Nama, alamat, varian produk, hingga total ongkir langsung rapi."
        highlights={[
          {
            title: "Checkout Instan ke WhatsApp",
            description:
              "Format pesanan otomatis terkirim ke WhatsApp admin lengkap dengan kode invoice dan rincian belanja.",
          },
          {
            title: "Dukung QRIS, Transfer & COD",
            description:
              "Berikan fleksibilitas metode pembayaran sesuai kebiasaan pelanggan UMKM di daerah Anda.",
          },
          {
            title: "Ringan di Koneksi HP",
            description:
              "Halaman order dirancang super cepat agar calon pembeli tidak batal belanja karena loading lama.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

