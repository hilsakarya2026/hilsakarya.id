import React from "react";
import PublicPageShell from "@/components/landing/PublicPageShell";
import MarketingFeatureTemplate from "@/components/landing/MarketingFeatureTemplate";

export const dynamic = "force-dynamic";

export default function KasirShiftPage() {
  return (
    <PublicPageShell>
      <MarketingFeatureTemplate
        badge="Kasir POS · Shift & Karyawan"
        title="Kontrol Akses Kasir, PIN Staf & Rekap Tutup Shift"
        description="Percayakan meja kasir ke karyawan dengan lebih tenang. Setiap staf memiliki akses terbatas sesuai peran, lengkap dengan pencatatan uang kas per shift."
        highlights={[
          {
            title: "Layar Kunci PIN Kasir",
            description:
              "Ganti petugas kasir dengan cepat menggunakan PIN masing-masing tanpa keluar dari perangkat toko.",
          },
          {
            title: "Hak Akses Pemilik vs Staf",
            description:
              "Karyawan fokus melayani transaksi di /pos, sementara laporan laba dan pengaturan tetap aman di akun pemilik.",
          },
          {
            title: "Rekap Setoran Harian",
            description:
              "Bandingkan uang tunai di laci dengan total penjualan sistem secara transparan saat tutup toko.",
          },
        ]}
      />
    </PublicPageShell>
  );
}

