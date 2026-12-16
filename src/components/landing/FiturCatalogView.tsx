import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Boxes,
  ClipboardList,
  Contact,
  Filter,
  FlaskConical,
  Mail,
  Megaphone,
  MessageSquare,
  Receipt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import ScrollReveal from "@/components/landing/ScrollReveal";
import { FeatureMockup, type MockupKind } from "@/components/landing/FiturMockups";

const ACCENT_ORANGE = "#F07418";

interface FeatureCardSpec {
  title: string;
  lead: string;
  body?: string;
  mockup: MockupKind;
}

interface ModuleSectionSpec {
  id: string;
  title: string;
  intro?: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  glow: string;
  tinted?: boolean;
  centered?: boolean;
  cards: FeatureCardSpec[];
  actionLabel?: string;
  actionHref?: string;
}

const PILLAR_1_MODULES: ModuleSectionSpec[] = [
  {
    id: "form-order",
    title: "Form Order",
    icon: ClipboardList,
    gradient: "linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)",
    glow: "0 12px 24px -6px rgba(37, 99, 235, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Hitung ongkir setiap pesanan secara otomatis",
        lead: "Bebaskan customer service Anda dari kegiatan menghitung ongkir yang sangat repetitif.",
        body: "Dengan hilsakarya.id, ongkir untuk setiap pesanan yang masuk terhitung otomatis langsung di form order sehingga admin bisa fokus melayani pelanggan dan menghasilkan lebih banyak closing.",
        mockup: "ongkir",
      },
      {
        title: "Order form super cepat yang sangat mudah dikostumisasi",
        lead: "Jangan biarkan calon customer kabur karena form order yang lambat dan ribet.",
        body: "Sambut pembeli dengan pengalaman memesan barang lewat form berkecepatan tinggi, mudah dimengerti, mendukung QRIS/Transfer/COD, dan fleksibel disesuaikan dengan bisnis Anda.",
        mockup: "custom-form",
      },
      {
        title:
          "Pelajari kebiasaan calon customer dengan Meta Pixel, TikTok Pixel & GTM",
        lead: "Instal Google Tag Manager, Meta Pixel & TikTok Pixel di hilsakarya.id sangat mudah!",
        body: "Cukup masukkan ID tracker di dashboard (plus dukungan CAPI server-side), Anda langsung dapat mempelajari perilaku pengunjung tanpa perlu menanam script kode secara manual.",
        mockup: "pixel-gtm",
      },
      {
        title: "Lengkapi informasi produk secara mendetail",
        lead: "Buang keraguan calon customer terhadap barang yang Anda jual!",
        body: "Tampilkan foto produk HD, deskripsi lengkap, harga coret, stok, hingga penawaran order bump agar calon pembeli semakin yakin menyelesaikan transaksi.",
        mockup: "product-detail",
      },
      {
        title: "Gunakan kupon untuk memberikan penawaran menarik pada customer",
        lead: "Closing berkali-kali lipat lebih banyak dengan promo kode kupon terukur.",
        body: "Buat kupon potongan nominal atau persentase sesuai kebutuhan kampanye promo Anda untuk mendorong pembeli segera checkout.",
        mockup: "coupon",
      },
    ],
  },
  {
    id: "team-order",
    title: "Team & Order Management",
    icon: Users,
    gradient: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
    glow: "0 12px 24px -6px rgba(5, 150, 105, 0.45)",
    tinted: false,
    cards: [
      {
        title: "Pahami kondisi tim secara instan melalui laporan performa",
        lead: "Dapatkan laporan performa tim CS dan kasir secara otomatis di dashboard.",
        body: "Pantau jumlah order masuk, rasio closing, dan omzet tiap anggota tim secara transparan agar Anda mudah mengambil keputusan pembinaan tim.",
        mockup: "team-report",
      },
      {
        title: "Atur pembagian jumlah pesanan ke setiap CS secara merata",
        lead: "Punya produk jawara dengan puluhan hingga ratusan order harian?",
        body: "Distribusikan pesanan secara merata menggunakan CS Rotator dan jadwal shift agar tidak ada admin yang kewalahan serta respon ke pembeli tetap cepat.",
        mockup: "cs-rotator",
      },
      {
        title: "Atur izin akses dan posisi untuk setiap anggota tim",
        lead: "Atur hak akses setiap fitur sesuai peran masing-masing anggota tim.",
        body: "Data keuangan perusahaan tetap terlindungi di akun Owner, admin CS fokus mengelola pesanan, dan kasir toko bekerja cepat lewat PIN perangkat POS.",
        mockup: "team-access",
      },
    ],
  },
  {
    id: "inventory-pos",
    title: "Inventory Management & Kasir POS",
    icon: Boxes,
    gradient: "linear-gradient(135deg, #1E4B8F 0%, #102850 100%)",
    glow: "0 12px 24px -6px rgba(16, 40, 80, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Tampilkan semua pilihan varian produk tanpa batasan",
        lead: "Produk Anda memiliki banyak ukuran, warna, atau varian rasa?",
        body: "Atur berbagai varian produk lengkap dengan SKU, harga, berat, dan barcode masing-masing agar pembeli bebas memilih sesuai kebutuhan.",
        mockup: "variants",
      },
      {
        title: "Pantau dan atur terus ketersediaan stok barang real-time",
        lead: "Jangan sampai kehabisan stok di tengah banjirnya pesanan!",
        body: "Stok dari penjualan toko online dan kasir fisik langsung terpotong otomatis dari satu sumber data, lengkap dengan fitur Stock Opname dan peringatan stok menipis.",
        mockup: "inventory-stock",
      },
      {
        title: "Kasir POS Offline-First, Scan Barcode & Cetak Struk",
        lead: "Keunggulan khas hilsakarya.id untuk toko fisik & retail modern.",
        body: "Tetap bisa transaksi, scan barcode via kamera HP atau scanner USB, dan cetak struk walau internet mati — otomatis sinkron ke server begitu sinyal kembali.",
        mockup: "pos-offline",
      },
    ],
  },
  {
    id: "expenses",
    title: "Expenses",
    icon: Receipt,
    gradient: "linear-gradient(135deg, #FBBF24 0%, #D97706 100%)",
    glow: "0 12px 24px -6px rgba(217, 119, 6, 0.45)",
    tinted: false,
    cards: [
      {
        title: "Catat semua pengeluaran perusahaan tanpa ada yang terlewat",
        lead: "Laporan pengeluaran harian rapi dan langsung masuk ke hitung untung-rugi.",
        body: "Catat belanja bahan baku, kemasan, listrik, gaji, hingga biaya operasional lainnya agar laporan keuangan usaha Anda selalu akurat.",
        mockup: "expenses-log",
      },
      {
        title: "Catat biaya iklan Facebook & TikTok secara terukur",
        lead: "Pantau biaya iklan harian dan bandingkan langsung dengan omzet masuk.",
        body: "Masukkan biaya kampanye iklan per kanal ke daftar pengeluaran otomatis agar margin ROAS dan profit bersih benar-benar realistis.",
        mockup: "ads-expense",
      },
    ],
  },
  {
    id: "notification",
    title: "Notification",
    icon: Bell,
    gradient: "linear-gradient(135deg, #FF9240 0%, #EA580C 100%)",
    glow: "0 12px 24px -6px rgba(234, 88, 12, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Pelayanan Fast Response dengan notifikasi langsung dari aplikasi",
        lead: "Takut pelayanan toko online Anda dinilai lambat oleh calon pembeli?",
        body: "hilsakarya.id menyajikan pemberitahuan langsung untuk setiap pesanan baru dan konfirmasi pembayaran sehingga tim admin dapat segera merespon.",
        mockup: "app-notif",
      },
      {
        title: "Notifikasi melalui E-mail, WhatsApp & Webhook / Slack",
        lead: "Dashboard sedang tidak terbuka di layar browser?",
        body: "Pemberitahuan order dan pembayaran tetap terkirim otomatis melalui server-side WhatsApp, E-mail, maupun webhook channel tim Anda.",
        mockup: "email-slack",
      },
    ],
  },
  {
    id: "smart-reporting",
    title: "Smart Reporting",
    icon: BarChart3,
    gradient: "linear-gradient(135deg, #A78BFA 0%, #6D28D9 100%)",
    glow: "0 12px 24px -6px rgba(109, 40, 217, 0.45)",
    tinted: false,
    cards: [
      {
        title: "Dapatkan laporan penjualan yang mendetail",
        lead: "Tinggalkan rekap spreadsheet manual yang menyita waktu.",
        body: "Lihat tren omzet harian, mingguan, dan bulanan gabungan toko online serta kasir POS secara instan dari satu layar dashboard.",
        mockup: "sales-report",
      },
      {
        title: "Pantau terus laporan pengeluaran perusahaan",
        lead: "Kendalikan arus kas agar pengeluaran tidak melebihi batas.",
        body: "Seluruh pos HPP, biaya iklan, dan operasional dirangkum rapi agar Anda mudah menekan biaya yang tidak efisien.",
        mockup: "expense-report",
      },
      {
        title: "Dapatkan laporan demografis mengenai customer",
        lead: "Ketahui kota dan wilayah penyumbang transaksi terbesar toko Anda.",
        body: "Gunakan data sebaran kota pembeli untuk menentukan target wilayah iklan dan penempatan stok/kurir terbaik.",
        mockup: "demographic",
      },
      {
        title: "Pantau terus jumlah profit (laba bersih) perusahaan",
        lead: "Tahu untung bersih usaha Anda setiap hari tanpa menebak-nebak.",
        body: "Laba bersih otomatis dihitung dari total penjualan dikurangi HPP modal, diskon, dan seluruh pengeluaran tercatat.",
        mockup: "profit-report",
      },
    ],
  },
];

const PILLAR_2_MODULES: ModuleSectionSpec[] = [
  {
    id: "messages-automation",
    title: "Messages Automation",
    intro:
      "Kirimkan pesan kepada calon customer melalui WhatsApp & SMS secara otomatis melalui integrasi server-side seperti Fonnte, Wablas, dan Zenziva.",
    icon: MessageSquare,
    gradient: "linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)",
    glow: "0 12px 24px -6px rgba(22, 163, 74, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Pesan Ucapan Selamat Datang",
        lead: "Kirimkan sapaan, rincian invoice, dan ucapan terima kasih otomatis sesaat setelah customer mengisi form order.",
        mockup: "wa-welcome",
      },
      {
        title: "Pesan Follow-up Berkala / Terjadwal",
        lead: "Kirimkan pengingat otomatis untuk setiap pesanan yang belum dibayar sesuai jadwal (1 jam, 24 jam, 48 jam) agar angka closing naik drastis.",
        mockup: "wa-followup",
      },
      {
        title: "Pesan Up-Selling / Cross Selling",
        lead: "Kirimkan penawaran produk pelengkap secara otomatis setelah paket diterima untuk memicu repeat order tanpa biaya iklan tambahan.",
        mockup: "wa-upsell",
      },
    ],
  },
  {
    id: "email-marketing",
    title: "Email Marketing",
    intro:
      "Integrasikan hilsakarya.id secara server-side dengan Resend atau Mailchimp untuk aktivitas Email Marketing yang profesional.",
    icon: Mail,
    gradient: "linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)",
    glow: "0 12px 24px -6px rgba(2, 132, 199, 0.45)",
    tinted: false,
    cards: [
      {
        title: "List Building",
        lead: "Bangun daftar email pelanggan secara otomatis dari setiap transaksi yang masuk dan kelompokkan berdasarkan produk yang dibeli.",
        mockup: "email-list",
      },
      {
        title: "Autoresponder",
        lead: "Kirimkan rangkaian email serial & terjadwal untuk panduan produk, edukasi, hingga voucher belanja berikutnya.",
        mockup: "email-autoresponder",
      },
      {
        title: "E-Mail Blast",
        lead: "Kirimkan kabar peluncuran produk baru, cerita brand, dan promo flash sale ke seluruh customer list Anda dengan mudah.",
        mockup: "email-blast",
      },
    ],
  },
  {
    id: "google-contacts",
    title: "Google Contacts",
    icon: Contact,
    gradient: "linear-gradient(135deg, #FB7185 0%, #E11D48 100%)",
    glow: "0 12px 24px -6px rgba(225, 29, 72, 0.42)",
    tinted: true,
    centered: true,
    cards: [
      {
        title: "Kontak customer tersimpan secara otomatis dan rapi",
        lead: "Customer service tidak perlu lagi menyimpan nomor kontak pembeli satu per satu secara manual.",
        body: "Nomor kontak yang masuk lewat order form otomatis terorganisir dengan label kode produk dan status pesanan sehingga mudah disinkronisasi ke perangkat tim.",
        mockup: "google-contacts",
      },
    ],
  },
  {
    id: "payment-processor",
    title: "Payment Processor",
    icon: Wallet,
    gradient: "linear-gradient(135deg, #2563EB 0%, #102850 100%)",
    glow: "0 12px 24px -6px rgba(16, 40, 80, 0.45)",
    tinted: false,
    centered: true,
    cards: [
      {
        title: "Cek mutasi & verifikasi otomatis untuk setiap transaksi",
        lead: "Selamat tinggal pengecekan mutasi transfer secara manual yang rawan salah!",
        body: "Dengan konektor server-side Midtrans, Xendit, dan Tripay (QRIS, Virtual Account, E-Wallet), status pembayaran terverifikasi lunas secara real-time via webhook.",
        mockup: "payment-mutation",
      },
    ],
  },
  {
    id: "ab-testing",
    title: "A/B Testing Form",
    icon: FlaskConical,
    gradient: "linear-gradient(135deg, #C084FC 0%, #7C3AED 100%)",
    glow: "0 12px 24px -6px rgba(124, 58, 237, 0.45)",
    tinted: true,
    centered: true,
    cards: [
      {
        title: "Uji variasi penawaran & bagi traffic secara presisi",
        lead: "Bandingkan performa beberapa variasi form order dalam satu tautan iklan.",
        body: "Atur persentase pembagian traffic (mis. 50% / 30% / 20%) untuk menemukan penawaran, headline, atau urutan form dengan rasio konversi tertinggi.",
        mockup: "ab-testing",
      },
    ],
  },
  {
    id: "logistic",
    title: "Logistic",
    intro:
      "Fitur Logistik hilsakarya.id membantu menghilangkan kendala pengiriman harian dari request pick-up, COD, hingga pantau resi otomatis.",
    icon: Truck,
    gradient: "linear-gradient(135deg, #FF9240 0%, #F07418 100%)",
    glow: "0 12px 24px -6px rgba(240, 116, 24, 0.5)",
    tinted: false,
    actionLabel: "LIHAT SELENGKAPNYA",
    actionHref: "/toko-online/logistik",
    cards: [
      {
        title: "Pick-up",
        lead: "Minta kurir menjemput paket langsung ke toko atau gudang Anda — berlaku untuk metode E-Payment maupun COD sehingga tim jauh lebih hemat tenaga.",
        mockup: "logistic-pickup",
      },
      {
        title: "Cash on Delivery (COD)",
        lead: "Dukung pengiriman COD lewat JNE, J&T Express, SAP Express, Ninja Xpress, dan ID Express agar calon pembeli makin percaya bertransaksi.",
        mockup: "logistic-cod",
      },
      {
        title: "Tracking Resi Otomatis",
        lead: "Pantau pergerakan paket dari pickup sampai diterima pembeli secara otomatis, lengkap dengan pemantauan paket RTS (Return to Sender).",
        mockup: "logistic-tracking",
      },
    ],
  },
  {
    id: "storefront",
    title: "Storefront",
    icon: ShoppingBag,
    gradient: "linear-gradient(135deg, #38BDF8 0%, #1D4ED8 100%)",
    glow: "0 12px 24px -6px rgba(29, 78, 216, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Toko Online Super Cepat yang Mudah Dikostumisasi",
        lead: "Atur warna tema, logo, banner, dan layout katalog sesuai karakter brand Anda tanpa perlu coding sama sekali.",
        mockup: "storefront-custom",
      },
      {
        title: "Simplified Checkout Process",
        lead: "Alur belanja 1-halaman yang ringkas dengan pilihan QRIS, VA Bank, E-Wallet, dan COD agar pengunjung langsung selesai bayar tanpa ribet.",
        mockup: "storefront-checkout",
      },
      {
        title: "Mobile Friendly",
        lead: "Lebih dari 80% pembeli online mengakses dari HP. Tampilan etalase hilsakarya.id selalu ringan, rapi, dan responsif di segala ukuran layar.",
        mockup: "storefront-mobile",
      },
      {
        title: "Customer Area & Lacak Pesanan",
        lead: "Pelanggan dapat mengecek status pembayaran dan perjalanan resi pesanan secara mandiri di /lacak tanpa harus terus bertanya ke CS.",
        mockup: "customer-area",
      },
    ],
  },
];

const PILLAR_3_MODULES: ModuleSectionSpec[] = [
  {
    id: "crm",
    title: "CRM",
    intro:
      "Persaingan bisnis online makin ketat — sales funnel saja tidak cukup. Pelihara hubungan dengan customer yang sudah pernah membeli (metode Flywheel) untuk meningkatkan repeat order tanpa biaya akuisisi tambahan.",
    icon: Users,
    gradient: "linear-gradient(135deg, #22D3EE 0%, #0284C7 100%)",
    glow: "0 12px 24px -6px rgba(2, 132, 199, 0.45)",
    tinted: true,
    cards: [
      {
        title: "Melihat ARPU / ARPC (Average Revenue Per Customer)",
        lead: "Ketahui rata-rata nilai belanja tiap pelanggan untuk mengukur potensi omzet tertinggi dari basis customer Anda.",
        mockup: "crm-arpu",
      },
      {
        title: "Melihat LTV (Lifetime Value)",
        lead: "Identifikasi pelanggan VIP dengan total nilai transaksi terbesar untuk diberikan program loyalitas dan penawaran khusus.",
        mockup: "crm-ltv",
      },
      {
        title: "Melihat Data Detail Customer",
        lead: "Akses cepat nomor kontak, alamat pengiriman, histori produk yang dibeli, dan riwayat interaksi tim sejak order pertama.",
        mockup: "crm-detail",
      },
      {
        title: "Membuat Catatan & Reminder",
        lead: "Tambahkan catatan khusus dan pengingat jadwal follow-up agar tim CS tidak melewatkan peluang repeat order.",
        mockup: "crm-reminder",
      },
      {
        title: "E-Mail Blast Personal",
        lead: "Kirimkan promo dan kabar terbaru yang relevan langsung ke segmen customer list pilihan Anda.",
        mockup: "email-blast",
      },
      {
        title: "Mengirim E-Mail, WA, SMS & Phonecall Secara Langsung",
        lead: "Tingkatkan engagement pelanggan secara personal melalui tombol aksi cepat WhatsApp, Email, SMS, maupun telepon langsung.",
        mockup: "crm-direct",
      },
    ],
  },
  {
    id: "funnel-effectiveness",
    title: "Funnel Effectiveness",
    icon: Filter,
    gradient: "linear-gradient(135deg, #FF9240 0%, #EA580C 100%)",
    glow: "0 12px 24px -6px rgba(234, 88, 12, 0.48)",
    tinted: false,
    centered: true,
    cards: [
      {
        title: "Pantau terus performa funnel penjualan",
        lead: "Yakin funnel penjualan Anda sudah maksimal?",
        body: "Pantau rasio konversi dari kunjungan halaman, pengisian form, hingga pembayaran lunas per produk untuk menemukan bagian yang paling berdampak meningkatkan omzet.",
        mockup: "funnel-chart",
      },
    ],
  },
  {
    id: "facebook-audiences",
    title: "Facebook & TikTok Audiences",
    icon: Megaphone,
    gradient: "linear-gradient(135deg, #60A5FA 0%, #4F46E5 100%)",
    glow: "0 12px 24px -6px rgba(79, 70, 229, 0.45)",
    tinted: true,
    centered: true,
    cards: [
      {
        title: "Update Custom Audiences & LAA secara otomatis",
        lead: "Ubah data pembeli nyata menjadi sumber traffic baru yang jauh lebih tertarget.",
        body: "Gunakan data pembeli lengkap dengan nilai LTV untuk membangun Custom Audience, Lookalike Audience (LAA), serta sinkronisasi Meta/TikTok Conversions API secara aman dari server.",
        mockup: "fb-audience",
      },
    ],
  },
];

function ModuleSectionBlock({ spec }: { spec: ModuleSectionSpec }) {
  const Icon = spec.icon;

  return (
    <section
      id={spec.id}
      className={`py-14 sm:py-20 scroll-mt-24 ${
        spec.tinted ? "bg-[#F4F8FD]" : "bg-white"
      }`}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Centered Module Icon + Title */}
        <ScrollReveal className="text-center max-w-2xl mx-auto space-y-3">
          <div
            className="w-14 h-14 rounded-2xl mx-auto text-white flex items-center justify-center ring-1 ring-inset ring-white/30"
            style={{ background: spec.gradient, boxShadow: spec.glow }}
          >
            <Icon className="w-6 h-6" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#102850] tracking-tight">
            {spec.title}
          </h3>
          {spec.intro && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              {spec.intro}
            </p>
          )}
        </ScrollReveal>

        {/* Cards Grid (Centered Single or 2-Column Alternating) */}
        {spec.centered ? (
          <div className="space-y-8">
            {spec.cards.map((card) => (
              <ScrollReveal key={card.title} className="group text-center space-y-6">
                <FeatureMockup kind={card.mockup} />
                <div className="max-w-2xl mx-auto space-y-2">
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#102850]">
                    {card.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
                    {card.lead}
                  </p>
                  {card.body && (
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {card.body}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
            {spec.cards.map((card, idx) => (
              <ScrollReveal
                key={card.title}
                delayMs={(idx % 2) * 100}
                className="group space-y-5"
              >
                <FeatureMockup kind={card.mockup} />
                <div className="space-y-2 px-1">
                  <h4 className="text-base sm:text-lg font-extrabold text-[#102850] leading-snug">
                    {card.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
                    {card.lead}
                  </p>
                  {card.body && (
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {card.body}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

        {spec.actionLabel && spec.actionHref && (
          <ScrollReveal className="text-center pt-2 space-y-3">
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Klik tombol di bawah untuk informasi lebih detail mengenai fitur{" "}
              <strong className="text-[#102850]">{spec.title}</strong>:
            </p>
            <Link
              href={spec.actionHref}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider border-2 border-[#F07418] text-[#F07418] hover:bg-[#F07418] hover:text-white transition-all duration-300"
            >
              <span>{spec.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}

export default function FiturCatalogView() {
  return (
    <div className="bg-white">
      {/* Quick Jump Pillar Bar */}
      <div className="bg-[#F8FAFC] border-b border-slate-200/70 py-3.5 px-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold">
          <a
            href="#pilar-bisnis"
            className="px-4 py-1.5 rounded-full bg-[#102850] text-white hover:opacity-95 transition-opacity"
          >
            1. Sistemasi Bisnis &amp; Kasir
          </a>
          <a
            href="#pilar-automation"
            className="px-4 py-1.5 rounded-full bg-white text-[#102850] border border-slate-200 hover:border-[#F07418] hover:text-[#F07418] transition-colors"
          >
            2. Automation &amp; Logistik
          </a>
          <a
            href="#pilar-scale"
            className="px-4 py-1.5 rounded-full bg-white text-[#102850] border border-slate-200 hover:border-[#F07418] hover:text-[#F07418] transition-colors"
          >
            3. Optimize &amp; Scale (CRM)
          </a>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* PILLAR 1 HEADER: Bisnis online & toko tidak pernah semudah ini!       */}
      {/* ===================================================================== */}
      <section id="pilar-bisnis" className="py-14 sm:py-18 bg-white scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <ScrollReveal playOnMount direction="left" className="md:col-span-5 flex justify-center">
            <div className="w-64 h-48 rounded-[2rem] bg-gradient-to-br from-[#EEF5FF] via-white to-[#FFF4EC] border border-slate-200/80 shadow-lg p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-[#102850] text-white text-[10px] font-extrabold">
                  hilsakarya.id OS
                </span>
                <Sparkles className="w-4 h-4 text-[#F07418]" />
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-3/4 rounded-full bg-[#102850]/15" />
                <div className="h-2.5 w-1/2 rounded-full bg-[#F07418]/35" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-extrabold">
                <span className="py-2 rounded-xl bg-white border border-slate-200 text-[#102850]">
                  Form
                </span>
                <span className="py-2 rounded-xl bg-[#F07418] text-white">
                  Kasir
                </span>
                <span className="py-2 rounded-xl bg-[#102850] text-white">
                  Laba
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal playOnMount delayMs={120} className="md:col-span-7 space-y-3 text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
              Pilar 01 · Operasional Terpadu
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#102850] tracking-tight leading-[1.12]">
              Bisnis online &amp; toko tidak pernah semudah ini!
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Sistemasikan bisnis Anda sesuai yang diinginkan — termasuk Form
              Order, pembagian kerja tim CS &amp; kasir, kontrol stok,
              pencatatan pengeluaran, notifikasi, hingga Smart Reporting.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {PILLAR_1_MODULES.map((spec) => (
        <ModuleSectionBlock key={spec.id} spec={spec} />
      ))}

      {/* Mid-page CTA Strip */}
      <div className="py-8 bg-white text-center border-y border-slate-100">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-lg hover:opacity-95 transition-opacity"
          style={{ backgroundColor: ACCENT_ORANGE }}
        >
          <span>Daftar Sekarang — Gratis Mulai</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* ===================================================================== */}
      {/* PILLAR 2 HEADER: Automation membuat semua jadi jauh lebih efisien     */}
      {/* ===================================================================== */}
      <section id="pilar-automation" className="py-14 sm:py-18 bg-white scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <ScrollReveal direction="left" className="md:col-span-5 flex justify-center">
            <div className="relative w-64 h-48 rounded-[2rem] bg-gradient-to-br from-[#102850] to-[#1E4682] text-white shadow-xl p-6 flex flex-col items-center justify-center gap-3">
              <span className="w-16 h-16 rounded-3xl bg-[#F07418] text-white flex items-center justify-center shadow-lg animate-subtle-float">
                <Bell className="w-8 h-8" />
              </span>
              <span className="absolute top-4 right-5 w-8 h-8 rounded-full bg-emerald-500 text-white text-xs font-black flex items-center justify-center shadow-md border-2 border-white">
                3
              </span>
              <div className="text-xs font-extrabold tracking-wide text-[#FFE0B5]">
                WA · Email · Payment · COD
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={100} className="md:col-span-7 space-y-3 text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
              Pilar 02 · Otomasi Server-Side
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight leading-[1.12]">
              Automation membuat semua jadi jauh lebih efisien
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Kirimkan notifikasi order &amp; follow-up otomatis melalui
              WhatsApp, SMS, dan Email. Verifikasi pembayaran otomatis, A/B
              testing form, hingga pick-up kurir &amp; tracking resi berjalan
              rapi di server.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {PILLAR_2_MODULES.map((spec) => (
        <ModuleSectionBlock key={spec.id} spec={spec} />
      ))}

      {/* ===================================================================== */}
      {/* PILLAR 3 HEADER: Optimize & Scale!                                    */}
      {/* ===================================================================== */}
      <section id="pilar-scale" className="py-14 sm:py-18 bg-white scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <ScrollReveal direction="left" className="md:col-span-5 flex justify-center">
            <div className="w-64 h-48 rounded-[2rem] bg-gradient-to-br from-[#FFF4EC] via-white to-[#EFF6FF] border border-orange-200/70 shadow-lg p-6 flex flex-col items-center justify-center gap-3">
              <span className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#FF9240] to-[#F07418] text-white flex items-center justify-center shadow-lg animate-subtle-float">
                <TrendingUp className="w-8 h-8" />
              </span>
              <div className="text-sm font-extrabold text-[#102850]">
                CRM · LTV · Funnel · LAA
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={100} className="md:col-span-7 space-y-3 text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F07418]">
              Pilar 03 · Pertumbuhan Berkelanjutan
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102850] tracking-tight leading-[1.12]">
              Optimize &amp; Scale!
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              Maksimalkan sales funnel, tingkatkan engagement pelanggan untuk
              menciptakan loyal customer sehingga repeat order dan profit
              tumbuh berlipat.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {PILLAR_3_MODULES.map((spec) => (
        <ModuleSectionBlock key={spec.id} spec={spec} />
      ))}

      {/* ===================================================================== */}
      {/* FINAL CONVERSION BANNER (Matching Screenshot 8 Bottom)                */}
      {/* ===================================================================== */}
      <section
        data-dark-surface="true"
        className="py-16 sm:py-20 text-white text-center px-5"
        style={{
          background: "linear-gradient(135deg, #102850 0%, #1B3B6F 100%)",
        }}
      >
        <ScrollReveal direction="scale" className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Terus Tingkatkan Omzet Bisnis Anda Dengan Mulai Memahami Customer
            Secara Menyeluruh Sekarang Juga!
          </h2>
          <div>
            <Link
              href="/register"
              className="inline-flex items-center gap-2.5 px-9 py-4 rounded-full text-sm sm:text-base font-extrabold uppercase tracking-wider text-white shadow-xl hover:-translate-y-0.5 hover:opacity-95 transition-all"
              style={{
                backgroundColor: ACCENT_ORANGE,
                boxShadow: "0 14px 28px -8px rgba(240, 116, 24, 0.55)",
              }}
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}

