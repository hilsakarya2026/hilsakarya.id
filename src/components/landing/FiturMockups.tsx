import React from "react";

export type MockupKind =
  | "ongkir"
  | "custom-form"
  | "pixel-gtm"
  | "product-detail"
  | "coupon"
  | "team-report"
  | "cs-rotator"
  | "team-access"
  | "variants"
  | "inventory-stock"
  | "pos-offline"
  | "expenses-log"
  | "ads-expense"
  | "app-notif"
  | "email-slack"
  | "sales-report"
  | "expense-report"
  | "demographic"
  | "profit-report"
  | "wa-welcome"
  | "wa-followup"
  | "wa-upsell"
  | "email-list"
  | "email-autoresponder"
  | "email-blast"
  | "google-contacts"
  | "payment-mutation"
  | "ab-testing"
  | "logistic-pickup"
  | "logistic-cod"
  | "logistic-tracking"
  | "storefront-custom"
  | "storefront-checkout"
  | "storefront-mobile"
  | "customer-area"
  | "crm-arpu"
  | "crm-ltv"
  | "crm-detail"
  | "crm-reminder"
  | "crm-direct"
  | "funnel-chart"
  | "fb-audience";

function BrowserWindow({
  title,
  children,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full ${
        wide ? "max-w-xl" : "max-w-md"
      } rounded-2xl bg-white border border-slate-200/90 shadow-[0_18px_40px_-18px_rgba(16,40,80,0.18)] overflow-hidden group-hover:shadow-[0_24px_48px_-16px_rgba(240,116,24,0.2)] transition-shadow duration-300`}
    >
      {/* macOS Top Chrome Bar */}
      <div className="h-7 px-3 bg-[#1E293B] flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
        </div>
        <span className="text-[10px] font-semibold text-white/75 truncate max-w-[220px]">
          {title}
        </span>
        <span className="w-8" />
      </div>
      {/* Inner Canvas */}
      <div className="p-4 bg-[#F8FAFC] min-h-[168px] flex flex-col justify-center">
        {children}
      </div>
    </div>
  );
}

export function FeatureMockup({ kind }: { kind: MockupKind }) {
  switch (kind) {
    case "ongkir":
      return (
        <BrowserWindow title="Form Order · Hitung Ongkir Otomatis">
          <div className="grid grid-cols-12 gap-2.5 text-[10px]">
            <div className="col-span-7 bg-white rounded-xl border border-slate-200 p-2.5 space-y-2">
              <div className="font-extrabold text-[#102850]">Pengiriman</div>
              <div className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                Kec. Cibungbulang, Bogor
              </div>
              <div className="space-y-1">
                <div className="flex justify-between px-2 py-1 rounded bg-orange-50 border border-orange-200 font-bold text-[#102850]">
                  <span>J&amp;T Express (COD)</span>
                  <span className="text-[#F07418]">Rp 14.000</span>
                </div>
                <div className="flex justify-between px-2 py-1 rounded bg-slate-50 text-slate-600">
                  <span>JNE REG</span>
                  <span>Rp 15.000</span>
                </div>
              </div>
            </div>
            <div className="col-span-5 bg-[#102850] text-white rounded-xl p-2.5 flex flex-col justify-between">
              <div className="font-bold text-[#FFB37A]">Ringkasan</div>
              <div className="space-y-1 text-[9px] text-white/85">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp 125.000</span>
                </div>
                <div className="flex justify-between">
                  <span>Ongkir</span>
                  <span>Rp 14.000</span>
                </div>
                <div className="flex justify-between font-extrabold text-white border-t border-white/20 pt-1">
                  <span>Total</span>
                  <span>Rp 139.000</span>
                </div>
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "custom-form":
      return (
        <BrowserWindow title="Order Form Builder · Cepat & Kustom">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="grid grid-cols-2 gap-2">
              <div className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500">
                Nama Lengkap *
              </div>
              <div className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500">
                No. WhatsApp *
              </div>
            </div>
            <div className="flex gap-1.5">
              {["QRIS", "Bank Transfer", "E-Wallet", "COD"].map((m, i) => (
                <span
                  key={m}
                  className={`px-2 py-1 rounded-lg font-bold border ${
                    i === 0
                      ? "bg-[#102850] text-white border-[#102850]"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {m}
                </span>
              ))}
            </div>
            <div className="w-full py-1.5 rounded-lg bg-[#F07418] text-white text-center font-extrabold">
              Beli Sekarang · Checkout Instan
            </div>
          </div>
        </BrowserWindow>
      );

    case "pixel-gtm":
      return (
        <BrowserWindow title="Tracking · Meta Pixel, TikTok & GTM">
          <div className="space-y-2 text-[10px]">
            {[
              { name: "Meta Pixel & CAPI", id: "123456789012345", status: "Purchase Tracked" },
              { name: "TikTok Pixel & Events", id: "C9ABCDEF123456", status: "Active" },
              { name: "Google Tag Manager", id: "GTM-HILSA26", status: "Connected" },
            ].map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-3 py-2"
              >
                <div>
                  <div className="font-extrabold text-[#102850]">{p.name}</div>
                  <div className="font-mono text-[9px] text-slate-400">{p.id}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[9px]">
                  ● {p.status}
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "product-detail":
      return (
        <BrowserWindow title="Editor Produk & Galeri Detail">
          <div className="grid grid-cols-12 gap-2.5 text-[10px]">
            <div className="col-span-5 bg-white rounded-xl border border-slate-200 p-2 space-y-1.5">
              {["Info Produk", "Varian & SKU", "Harga & HPP", "Order Bump", "SEO & Pixel"].map(
                (tab, idx) => (
                  <div
                    key={tab}
                    className={`px-2 py-1 rounded-md font-bold ${
                      idx === 0
                        ? "bg-orange-50 text-[#F07418]"
                        : "text-slate-500"
                    }`}
                  >
                    {tab}
                  </div>
                )
              )}
            </div>
            <div className="col-span-7 bg-white rounded-xl border border-slate-200 p-2.5 space-y-2">
              <div className="h-14 rounded-lg bg-gradient-to-br from-[#102850] to-[#1E4682] flex items-center justify-center text-white font-extrabold text-xs">
                Foto Produk HD
              </div>
              <div className="font-extrabold text-[#102850]">
                Paket Skincare Glow Series
              </div>
              <div className="flex items-center justify-between">
                <span className="font-black text-[#F07418]">Rp 149.000</span>
                <span className="line-through text-slate-400 text-[9px]">Rp 199.000</span>
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "coupon":
      return (
        <BrowserWindow title="Kupon Diskon & Penawaran Promo">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2.5 text-[10px]">
            <div className="flex items-center gap-2">
              <div className="flex-1 px-2.5 py-1.5 rounded-lg border border-dashed border-[#F07418] bg-orange-50 font-mono font-extrabold text-[#F07418]">
                PROMO25
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-[#102850] text-white font-bold">
                Terapkan
              </span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded-lg">
              <span>Potongan Kupon (25%)</span>
              <span>- Rp 37.250</span>
            </div>
            <div className="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-center font-extrabold">
              Hemat Rp 37.250 · Lanjut Bayar
            </div>
          </div>
        </BrowserWindow>
      );

    case "team-report":
      return (
        <BrowserWindow title="Laporan Performa Tim CS & Kasir">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden text-[10px]">
            <div className="grid grid-cols-4 bg-slate-100 px-2.5 py-1.5 font-extrabold text-[#102850]">
              <span>Nama Staf</span>
              <span>Order</span>
              <span>Closing</span>
              <span>Omzet</span>
            </div>
            {[
              { name: "Dina (CS)", order: "64", rate: "78%", rev: "Rp 8,4 jt" },
              { name: "Raka (CS)", order: "58", rate: "74%", rev: "Rp 7,1 jt" },
              { name: "Sari (POS)", order: "92", rate: "100%", rev: "Rp 6,5 jt" },
            ].map((row) => (
              <div
                key={row.name}
                className="grid grid-cols-4 px-2.5 py-2 border-t border-slate-100 font-semibold text-slate-700"
              >
                <span className="font-bold text-[#102850]">{row.name}</span>
                <span>{row.order}</span>
                <span className="text-emerald-600 font-bold">{row.rate}</span>
                <span className="text-[#F07418] font-bold">{row.rev}</span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "cs-rotator":
      return (
        <BrowserWindow title="CS Rotator · Distribusi Order Otomatis">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2.5 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#102850]">
                Distribusi Merata per Shift
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[9px]">
                Aktif
              </span>
            </div>
            {[
              { name: "CS 1 · Pagi (08–15)", pct: "w-3/5", label: "40%" },
              { name: "CS 2 · Siang (12–19)", pct: "w-1/2", label: "35%" },
              { name: "CS 3 · Malam (15–22)", pct: "w-1/3", label: "25%" },
            ].map((cs) => (
              <div key={cs.name} className="space-y-1">
                <div className="flex justify-between font-bold text-slate-600">
                  <span>{cs.name}</span>
                  <span className="text-[#102850]">{cs.label}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full ${cs.pct} rounded-full bg-[#F07418]`} />
                </div>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "team-access":
      return (
        <BrowserWindow title="Manajemen Hak Akses & PIN Staf">
          <div className="space-y-2 text-[10px]">
            {[
              { role: "Owner / Pemilik", perms: "Akses Penuh · Keuangan · Pengaturan" },
              { role: "Admin CS", perms: "Kelola Order · Resi · Follow-up WA" },
              { role: "Kasir Toko (PIN)", perms: "Layar POS Offline · Buka/Tutup Shift" },
            ].map((r, i) => (
              <div
                key={r.role}
                className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-3 py-2"
              >
                <div>
                  <div className="font-extrabold text-[#102850]">{r.role}</div>
                  <div className="text-[9px] text-slate-500">{r.perms}</div>
                </div>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 flex items-center ${
                    i === 0 ? "bg-[#102850] justify-end" : "bg-[#F07418] justify-end"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-white" />
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "variants":
      return (
        <BrowserWindow title="Varian Produk Tanpa Batas">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#102850]">Kemeja Linen Premium</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold">
                1.375 Stok
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Navy · M", "Navy · L", "Cream · M", "Cream · XL", "Sage · L"].map(
                (v, i) => (
                  <span
                    key={v}
                    className={`px-2 py-1 rounded-lg font-bold border ${
                      i === 0
                        ? "bg-[#102850] text-white border-[#102850]"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {v}
                  </span>
                )
              )}
            </div>
          </div>
        </BrowserWindow>
      );

    case "inventory-stock":
      return (
        <BrowserWindow title="Kontrol Stok Real-Time & Opname">
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5 text-[10px]">
            {[
              { sku: "KS-001", name: "Kopi Arabika 250g", stock: "48 pcs", ok: true },
              { sku: "BR-014", name: "Brownies Almond", stock: "4 pcs · Menipis", ok: false },
              { sku: "TT-008", name: "Teh Tarik 500ml", stock: "35 pcs", ok: true },
            ].map((item) => (
              <div
                key={item.sku}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50"
              >
                <div>
                  <span className="font-mono text-[9px] text-slate-400 mr-1.5">
                    {item.sku}
                  </span>
                  <span className="font-bold text-[#102850]">{item.name}</span>
                </div>
                <span
                  className={`font-extrabold ${
                    item.ok ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {item.stock}
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "pos-offline":
      return (
        <BrowserWindow title="Kasir POS Offline-First · Scan Barcode">
          <div className="grid grid-cols-12 gap-2 text-[10px]">
            <div className="col-span-7 bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#102850]">Keranjang Kasir</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[9px]">
                  Offline Ready
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>2x Kopi Susu</span>
                <span className="font-bold">Rp 36.000</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>1x Croissant</span>
                <span className="font-bold">Rp 22.000</span>
              </div>
            </div>
            <div className="col-span-5 bg-[#102850] text-white rounded-xl p-2.5 flex flex-col justify-between">
              <div className="text-[9px] text-white/75">Total Bayar</div>
              <div className="text-sm font-black text-[#FFB37A]">Rp 58.000</div>
              <div className="py-1 rounded bg-[#F07418] text-center font-extrabold text-[9px]">
                Bayar &amp; Cetak
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "expenses-log":
      return (
        <BrowserWindow title="Catatan Pengeluaran & Operasional">
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5 text-[10px]">
            {[
              { cat: "Bahan Baku", note: "Biji Kopi & Susu", amt: "Rp 850.000" },
              { cat: "Packaging", note: "Kardus & Bubble Wrap", amt: "Rp 240.000" },
              { cat: "Operasional", note: "Listrik & Internet Toko", amt: "Rp 420.000" },
            ].map((e) => (
              <div
                key={e.note}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50"
              >
                <div>
                  <span className="px-1.5 py-0.5 rounded bg-orange-50 text-[#F07418] font-bold text-[9px] mr-1.5">
                    {e.cat}
                  </span>
                  <span className="font-bold text-slate-700">{e.note}</span>
                </div>
                <span className="font-extrabold text-[#102850]">{e.amt}</span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "ads-expense":
      return (
        <BrowserWindow title="Biaya Iklan Meta & TikTok Ads">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#102850]">
                Campaign · Promo Lebaran
              </span>
              <span className="text-emerald-600 font-extrabold">ROAS 5.4x</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-lg bg-blue-50">
                <div className="text-[9px] text-slate-500">Ad Spend Hari Ini</div>
                <div className="font-extrabold text-[#102850]">Rp 450.000</div>
              </div>
              <div className="p-2 rounded-lg bg-orange-50">
                <div className="text-[9px] text-slate-500">Omzet Terukur</div>
                <div className="font-extrabold text-[#F07418]">Rp 2.430.000</div>
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "app-notif":
      return (
        <BrowserWindow title="Notifikasi Order Real-Time">
          <div className="space-y-2 text-[10px]">
            {[
              { title: "Order Baru #HK-3021", sub: "Budi · Rp 215.000 (QRIS)", time: "Baru saja" },
              { title: "Pembayaran Lunas #HK-3019", sub: "Sinta · Rp 149.000", time: "2 mnt lalu" },
            ].map((n) => (
              <div
                key={n.title}
                className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-2xs"
              >
                <div>
                  <div className="font-extrabold text-[#102850]">{n.title}</div>
                  <div className="text-[9px] text-slate-500">{n.sub}</div>
                </div>
                <span className="text-[9px] font-bold text-[#F07418]">{n.time}</span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "email-slack":
      return (
        <BrowserWindow title="Notifikasi E-mail, WA & Webhook Tim">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            {[
              { ch: "WhatsApp Admin", status: "Aktif", color: "bg-emerald-500" },
              { ch: "E-Mail Notifikasi", status: "Aktif", color: "bg-sky-500" },
              { ch: "Slack / Webhook Channel", status: "Siap Server", color: "bg-[#102850]" },
            ].map((c) => (
              <div key={c.ch} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-bold text-[#102850]">
                  <span className={`w-2.5 h-2.5 rounded-full ${c.color}`} />
                  {c.ch}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[9px]">
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "sales-report":
      return (
        <BrowserWindow title="Smart Reporting · Grafik Penjualan">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2.5 text-[10px]">
            <div className="flex justify-between items-center">
              <span className="font-extrabold text-[#102850]">Tren Omzet 7 Hari</span>
              <span className="font-extrabold text-emerald-600">+28,5%</span>
            </div>
            <div className="flex items-end gap-2 h-20 pt-2">
              {[42, 55, 48, 72, 65, 88, 96].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === 6 ? "#F07418" : "#102850",
                    opacity: 0.25 + i * 0.12,
                  }}
                />
              ))}
            </div>
          </div>
        </BrowserWindow>
      );

    case "expense-report":
      return (
        <BrowserWindow title="Laporan Pengeluaran Bulanan">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg bg-slate-50">
                <div className="text-[9px] text-slate-500">HPP</div>
                <div className="font-extrabold text-[#102850]">Rp 12,4 jt</div>
              </div>
              <div className="p-2 rounded-lg bg-orange-50">
                <div className="text-[9px] text-slate-500">Iklan</div>
                <div className="font-extrabold text-[#F07418]">Rp 3,2 jt</div>
              </div>
              <div className="p-2 rounded-lg bg-sky-50">
                <div className="text-[9px] text-slate-500">Operasional</div>
                <div className="font-extrabold text-sky-700">Rp 2,1 jt</div>
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "demographic":
      return (
        <BrowserWindow title="Laporan Demografis Pembeli">
          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-4 text-[10px]">
            <div className="space-y-1.5 flex-1">
              {[
                { city: "Jabodetabek", pct: "44%", color: "#102850" },
                { city: "Bandung & Jabar", pct: "26%", color: "#F07418" },
                { city: "Surabaya & Jatim", pct: "18%", color: "#0EA5E9" },
                { city: "Luar Jawa", pct: "12%", color: "#10B981" },
              ].map((d) => (
                <div key={d.city} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.city}
                  </span>
                  <span className="font-extrabold text-[#102850]">{d.pct}</span>
                </div>
              ))}
            </div>
            <div
              className="w-20 h-20 rounded-full shrink-0"
              style={{
                background:
                  "conic-gradient(#102850 0% 44%, #F07418 44% 70%, #0EA5E9 70% 88%, #10B981 88% 100%)",
                padding: "14px",
              }}
            >
              <div className="w-full h-full rounded-full bg-white" />
            </div>
          </div>
        </BrowserWindow>
      );

    case "profit-report":
      return (
        <BrowserWindow title="Laporan Profit & Laba Bersih">
          <div className="bg-[#102850] text-white rounded-xl p-3.5 space-y-2 text-[10px]">
            <div className="flex justify-between">
              <span className="text-white/75">Net Profit Bulan Ini</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-bold text-[9px]">
                Margin 34,2%
              </span>
            </div>
            <div className="text-2xl font-black text-[#FFB37A]">Rp 18.750.000</div>
            <div className="text-[9px] text-white/75">
              Otomatis dihitung dari Omzet Online + Kasir POS dikurangi HPP &amp; Pengeluaran
            </div>
          </div>
        </BrowserWindow>
      );

    case "wa-welcome":
      return (
        <BrowserWindow title="Messages Automation · Ucapan Selamat Datang">
          <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3 space-y-1.5 text-[10px]">
            <div className="font-extrabold text-emerald-800">
              Auto-Send · Saat Order Masuk
            </div>
            <div className="bg-white rounded-lg p-2.5 text-slate-700 leading-relaxed shadow-2xs">
              &ldquo;Halo <strong>{"{{nama}}"}</strong>, terima kasih telah memesan{" "}
              <strong>{"{{produk}}"}</strong>! Total tagihan Rp 139.000...&rdquo;
            </div>
          </div>
        </BrowserWindow>
      );

    case "wa-followup":
      return (
        <BrowserWindow title="Follow-Up Berkala / Terjadwal">
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-2 text-[10px]">
            {[
              { inv: "#HK-3012", step: "FU 1 · 1 Jam", done: true },
              { inv: "#HK-3015", step: "FU 2 · 24 Jam", done: true },
              { inv: "#HK-3018", step: "FU 3 · 48 Jam", done: false },
            ].map((f) => (
              <div
                key={f.inv}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50"
              >
                <span className="font-mono font-bold text-[#102850]">{f.inv}</span>
                <span className="text-slate-500">{f.step}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    f.done
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {f.done ? "Terkirim" : "Terjadwal"}
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "wa-upsell":
      return (
        <BrowserWindow title="Pesan Up-Selling & Cross-Selling">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <span className="inline-block px-2 py-0.5 rounded-full bg-orange-50 text-[#F07418] font-extrabold text-[9px]">
              H+7 Setelah Paket Diterima
            </span>
            <p className="text-slate-600 leading-relaxed">
              &ldquo;Khusus pelanggan setia, tambah <strong>Serum Mini</strong> hari
              ini diskon spesial 30% + gratis ongkir!&rdquo;
            </p>
          </div>
        </BrowserWindow>
      );

    case "email-list":
      return (
        <BrowserWindow title="Email Marketing · List Building">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="font-extrabold text-[#102850]">
              Sinkron Otomatis ke Audience
            </div>
            <div className="flex items-center justify-between bg-sky-50 px-2.5 py-2 rounded-lg">
              <span className="font-bold text-sky-900">Resend / Mailchimp List</span>
              <span className="font-extrabold text-sky-700">1.480 Kontak</span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "email-autoresponder":
      return (
        <BrowserWindow title="Email Autoresponder Serial">
          <div className="space-y-1.5 text-[10px]">
            {["Hari 0 · Invoice & Panduan", "Hari 3 · Tips Pemakaian Produk", "Hari 14 · Voucher Repeat Order"].map(
              (s, i) => (
                <div
                  key={s}
                  className="flex items-center justify-between bg-white rounded-lg border border-slate-200 px-3 py-1.5"
                >
                  <span className="font-bold text-[#102850]">{s}</span>
                  <span className="text-[9px] font-extrabold text-[#F07418]">
                    Step {i + 1}
                  </span>
                </div>
              )
            )}
          </div>
        </BrowserWindow>
      );

    case "email-blast":
      return (
        <BrowserWindow title="E-Mail Blast Promo">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="px-2.5 py-1.5 rounded bg-slate-50 font-bold text-[#102850]">
              Subject: Flash Sale Akhir Pekan Khusus Member!
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-500">Target: 1.480 Customer</span>
              <span className="px-3 py-1 rounded-lg bg-[#F07418] text-white font-extrabold">
                Kirim Blast
              </span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "google-contacts":
      return (
        <BrowserWindow title="Google Contacts · Auto-Save Kontak" wide>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-[10px]">
            {[
              { name: "Andi Pratama [KS-01 · LUNAS]", phone: "+62 812-8890-xxxx" },
              { name: "Nadia Putri [BP-04 · COD]", phone: "+62 857-1102-xxxx" },
              { name: "Rizky Ramadhan [TT-02 · LUNAS]", phone: "+62 813-4421-xxxx" },
            ].map((c) => (
              <div key={c.name} className="flex items-center justify-between px-3 py-2">
                <span className="font-bold text-[#102850]">{c.name}</span>
                <span className="font-mono text-slate-500">{c.phone}</span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "payment-mutation":
      return (
        <BrowserWindow title="Payment Processor · Verifikasi Otomatis" wide>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-[10px]">
            {[
              { id: "HK-3021", method: "QRIS Midtrans", amt: "Rp 215.000", st: "PAID" },
              { id: "HK-3020", method: "BCA Virtual Account", amt: "Rp 349.000", st: "PAID" },
              { id: "HK-3019", method: "GoPay / ShopeePay", amt: "Rp 128.000", st: "PAID" },
            ].map((tx) => (
              <div key={tx.id} className="grid grid-cols-4 px-3 py-2 items-center">
                <span className="font-mono font-bold text-[#102850]">{tx.id}</span>
                <span className="text-slate-600">{tx.method}</span>
                <span className="font-extrabold text-[#F07418]">{tx.amt}</span>
                <span className="justify-self-end px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-[9px]">
                  {tx.st}
                </span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "ab-testing":
      return (
        <BrowserWindow title="A/B Testing Form · Traffic Distribution" wide>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5 text-[10px]">
            {[
              { form: "Form A · Promo Bundling", pct: "50%", w: "w-1/2", conv: "CR 6,8%" },
              { form: "Form B · Gratis Ongkir", pct: "30%", w: "w-[30%]", conv: "CR 5,1%" },
              { form: "Form C · Flash Diskon", pct: "20%", w: "w-[20%]", conv: "CR 4,4%" },
            ].map((row) => (
              <div key={row.form} className="space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-[#102850]">{row.form}</span>
                  <span className="text-[#F07418]">
                    {row.pct} · {row.conv}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full ${row.w} rounded-full bg-[#102850]`} />
                </div>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "logistic-pickup":
      return (
        <BrowserWindow title="Logistik · Request Pick-Up Kurir">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#102850]">
                12 Paket Siap Dijemput
              </span>
              <span className="px-2 py-0.5 rounded bg-orange-50 text-[#F07418] font-bold">
                J&amp;T · JNE · SAP
              </span>
            </div>
            <div className="py-1.5 rounded-lg bg-[#102850] text-white text-center font-extrabold">
              Request Pick-Up Sekarang
            </div>
          </div>
        </BrowserWindow>
      );

    case "logistic-cod":
      return (
        <BrowserWindow title="Cash on Delivery (COD) Nasional">
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-white rounded-xl border border-slate-200 p-2.5">
              <div className="text-[9px] text-slate-500">Success Rate COD</div>
              <div className="text-lg font-black text-emerald-600">94,6%</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-2.5">
              <div className="text-[9px] text-slate-500">Kurir COD Aktif</div>
              <div className="text-sm font-extrabold text-[#102850] mt-1">
                JNE, J&amp;T, SAP, Ninja, ID
              </div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "logistic-tracking":
      return (
        <BrowserWindow title="Tracking Resi & Monitor RTS Otomatis">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="font-mono font-extrabold text-[#102850]">
              AWB: JP892341092 · J&amp;T Express
            </div>
            <div className="flex items-center justify-between text-[9px] font-bold">
              <span className="text-emerald-600">✓ Pickup</span>
              <span className="text-emerald-600">✓ Transit</span>
              <span className="text-[#F07418]">● Kurir Antar</span>
              <span className="text-slate-400">○ Diterima</span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "storefront-custom":
      return (
        <BrowserWindow title="Storefront · Etalase /s/nama-toko">
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-2 text-[10px]">
            <div className="h-10 rounded-lg bg-gradient-to-r from-[#102850] to-[#F07418] px-3 flex items-center text-white font-extrabold">
              Katalog Resmi Toko Anda
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {["Produk A", "Produk B", "Produk C"].map((p) => (
                <div key={p} className="rounded-lg bg-slate-50 p-1.5 text-center font-bold text-[#102850]">
                  <div className="h-8 rounded bg-slate-200 mb-1" />
                  {p}
                </div>
              ))}
            </div>
          </div>
        </BrowserWindow>
      );

    case "storefront-checkout":
      return (
        <BrowserWindow title="Simplified 1-Page Checkout">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5 text-[10px]">
            <div className="font-extrabold text-[#102850]">
              Pilih Metode Pembayaran
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-bold">
              <span className="px-2 py-1 rounded bg-orange-50 text-[#F07418] border border-orange-200">
                ✓ QRIS Instan
              </span>
              <span className="px-2 py-1 rounded bg-slate-50 text-slate-600 border border-slate-200">
                VA BCA / BRI / BNI
              </span>
              <span className="px-2 py-1 rounded bg-slate-50 text-slate-600 border border-slate-200">
                GoPay / OVO / DANA
              </span>
              <span className="px-2 py-1 rounded bg-slate-50 text-slate-600 border border-slate-200">
                Bayar di Tempat (COD)
              </span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "storefront-mobile":
      return (
        <BrowserWindow title="Mobile Friendly Storefront">
          <div className="mx-auto w-32 rounded-2xl border-4 border-[#102850] bg-white p-2 space-y-1.5 text-[9px]">
            <div className="h-8 rounded-lg bg-[#F07418] text-white font-extrabold flex items-center justify-center">
              hilsakarya.id
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="h-10 rounded bg-slate-100" />
              <div className="h-10 rounded bg-slate-100" />
            </div>
            <div className="py-1 rounded bg-[#102850] text-white text-center font-bold">
              Pesan Cepat
            </div>
          </div>
        </BrowserWindow>
      );

    case "customer-area":
      return (
        <BrowserWindow title="Customer Area & Lacak Pesanan">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="flex justify-between font-bold text-[#102850]">
              <span>Riwayat Pesanan Pembeli</span>
              <span className="text-[#F07418]">/lacak</span>
            </div>
            <div className="px-2.5 py-2 rounded-lg bg-slate-50 flex justify-between">
              <span className="font-semibold">Paket Kopi 250g · #HK-2998</span>
              <span className="font-extrabold text-emerald-600">Dikirim</span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "crm-arpu":
      return (
        <BrowserWindow title="CRM · ARPU / ARPC Analytics">
          <div className="grid grid-cols-2 gap-2.5 text-[10px]">
            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <div className="text-[9px] text-slate-500">Avg. Revenue / Customer</div>
              <div className="text-lg font-black text-[#102850] mt-0.5">
                Rp 385.000
              </div>
            </div>
            <div className="bg-orange-50 rounded-xl border border-orange-200 p-3">
              <div className="text-[9px] text-slate-600">Repeat Order Rate</div>
              <div className="text-lg font-black text-[#F07418] mt-0.5">42,8%</div>
            </div>
          </div>
        </BrowserWindow>
      );

    case "crm-ltv":
      return (
        <BrowserWindow title="CRM · Lifetime Value (LTV)">
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-[10px]">
            {[
              { name: "Rina Wulandari", orders: "9x order", ltv: "Rp 2.450.000" },
              { name: "Dedi Kurniawan", orders: "6x order", ltv: "Rp 1.680.000" },
            ].map((c) => (
              <div key={c.name} className="flex justify-between px-3 py-2">
                <span className="font-bold text-[#102850]">{c.name}</span>
                <span className="text-slate-500">{c.orders}</span>
                <span className="font-extrabold text-emerald-600">{c.ltv}</span>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "crm-detail":
      return (
        <BrowserWindow title="Profil & Histori Detail Customer">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5 text-[10px]">
            <div className="font-extrabold text-[#102850]">
              Rina Wulandari · VIP Customer
            </div>
            <div className="text-[9px] text-slate-500">
              Bogor · +62 812-xxxx · 9 Transaksi · Terakhir belanja 3 hari lalu
            </div>
            <div className="flex gap-1.5 pt-1">
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[9px]">
                Loyal Buyer
              </span>
              <span className="px-2 py-0.5 rounded bg-orange-50 text-[#F07418] font-bold text-[9px]">
                Skincare
              </span>
            </div>
          </div>
        </BrowserWindow>
      );

    case "crm-reminder":
      return (
        <BrowserWindow title="Catatan Interaksi & Reminder CS">
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2 text-[10px]">
            <div className="font-extrabold text-[#102850]">
              Reminder Follow-up Restok
            </div>
            <div className="px-2.5 py-1.5 rounded bg-amber-50 border border-amber-200 text-amber-900">
              Hubungi kembali tgl 25 · Tawarkan paket refill bulanan
            </div>
          </div>
        </BrowserWindow>
      );

    case "crm-direct":
      return (
        <BrowserWindow title="Kontak Langsung WA, Email & Phonecall">
          <div className="flex items-center justify-center gap-2 py-3 text-[10px] font-extrabold">
            <span className="px-3 py-2 rounded-xl bg-emerald-500 text-white">
              WhatsApp
            </span>
            <span className="px-3 py-2 rounded-xl bg-sky-500 text-white">
              E-Mail
            </span>
            <span className="px-3 py-2 rounded-xl bg-[#102850] text-white">
              Phonecall
            </span>
          </div>
        </BrowserWindow>
      );

    case "funnel-chart":
      return (
        <BrowserWindow title="Funnel Effectiveness Analytics" wide>
          <div className="grid grid-cols-3 gap-3 text-center text-[10px]">
            {[
              { label: "Page View → Form", pct: "68%", color: "#102850" },
              { label: "Form → Checkout", pct: "34%", color: "#0EA5E9" },
              { label: "Checkout → Paid", pct: "86%", color: "#F07418" },
            ].map((g) => (
              <div
                key={g.label}
                className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5"
              >
                <div
                  className="text-xl font-black"
                  style={{ color: g.color }}
                >
                  {g.pct}
                </div>
                <div className="text-[9px] font-bold text-slate-500">
                  {g.label}
                </div>
              </div>
            ))}
          </div>
        </BrowserWindow>
      );

    case "fb-audience":
      return (
        <BrowserWindow title="Facebook & TikTok Custom Audiences + LAA" wide>
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5 text-[10px]">
            <div className="font-extrabold text-[#102850] mb-1">
              Export &amp; Auto-Sync Audience
            </div>
            {[
              "Facebook Custom Audience (LTV)",
              "Lookalike Audience (LAA) Buyers",
              "Meta CAPI & TikTok Offline Conversions",
              "Export CSV / Excel Pelanggan",
            ].map((opt, idx) => (
              <div
                key={opt}
                className={`px-2.5 py-1.5 rounded-lg font-bold ${
                  idx === 0
                    ? "bg-orange-50 text-[#F07418]"
                    : "bg-slate-50 text-slate-700"
                }`}
              >
                {opt}
              </div>
            ))}
          </div>
        </BrowserWindow>
      );
  }
}

