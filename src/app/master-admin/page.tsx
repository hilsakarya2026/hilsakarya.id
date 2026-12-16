import Link from "next/link";
import {
  BadgeCheck,
  DollarSign,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getLandingConfig } from "@/lib/landing";
import { getAllServerIntegrationStatus } from "@/lib/integrations";
import { formatDateTimeID, formatRupiah } from "@/lib/format";
import MaintenanceToggleCard from "@/components/admin/MaintenanceToggleCard";

export const dynamic = "force-dynamic";

export default async function MasterAdminOverviewPage() {
  const [
    totalStores,
    verifiedStores,
    totalUsers,
    totalOrders,
    pendingPayouts,
    gmvAgg,
    recentStores,
    recentOrders,
    landingConfig,
  ] = await Promise.all([
    prisma.store.count(),
    prisma.store.count({ where: { isVerified: true } }),
    prisma.user.count(),
    prisma.order.count(),
    prisma.payoutRequest.count({
      where: { status: { in: ["PENDING", "APPROVED"] } },
    }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" }, isRts: false },
      _sum: { totalAmount: true },
    }),
    prisma.store.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        owner: { select: { name: true, email: true } },
        _count: { select: { products: true, orders: true } },
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        store: { select: { name: true, slug: true } },
      },
    }),
    getLandingConfig(),
  ]);

  const totalGmv = gmvAgg._sum.totalAmount ?? 0;
  const serverReadiness = getAllServerIntegrationStatus();

  const kpis = [
    {
      label: "Total Toko Terdaftar",
      value: totalStores.toLocaleString("id-ID"),
      sub: `${verifiedStores} toko terverifikasi`,
      icon: Store,
      color: "bg-orange-50 text-[#F07418]",
    },
    {
      label: "Total GMV Platform",
      value: formatRupiah(totalGmv),
      sub: "Akumulasi order valid (non-batal & non-RTS)",
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Pesanan",
      value: totalOrders.toLocaleString("id-ID"),
      sub: "Online Storefront & Kasir POS",
      icon: ShoppingBag,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Pengguna",
      value: totalUsers.toLocaleString("id-ID"),
      sub: "Master Admin, Merchant & Staff",
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102850] tracking-tight">
            Ringkasan Platform
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau performa seluruh toko, GMV bersih, pencairan dana, serta status integrasi server.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {pendingPayouts > 0 && (
            <Link
              href="/master-admin/payouts"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs font-extrabold transition"
            >
              <Wallet className="w-3.5 h-3.5 text-[#F07418]" />
              <span>{pendingPayouts} Pencairan Perlu Diproses</span>
            </Link>
          )}
          <Link
            href="/master-admin/landing-cms"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#F07418] hover:opacity-95 text-white text-xs font-extrabold shadow-sm transition"
          >
            Edit Landing Page CMS
          </Link>
        </div>
      </div>

      {/* Maintenance Mode Control */}
      <MaintenanceToggleCard
        initialEnabled={landingConfig.maintenanceMode}
        initialMessage={landingConfig.maintenanceMessage}
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-[#102850]">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-400 mt-1">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Server-Side Integration Health Monitor (Zero Keys Exposed) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#102850]">
                Status Integrasi Gateway &amp; API Server (.env)
              </h2>
              <p className="text-xs text-slate-500">
                Seluruh API Key pihak ketiga berada 100% di sisi server. Hijau menandakan kredensial aktif di environment server.
              </p>
            </div>
          </div>
          <Link
            href="/master-admin/payouts"
            className="text-xs font-bold text-[#F07418] hover:underline shrink-0"
          >
            Kelola Pencairan Dana &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            {
              title: "Payment Gateway",
              items: [
                { name: "Midtrans", ok: serverReadiness.payment.MIDTRANS },
                { name: "Xendit", ok: serverReadiness.payment.XENDIT },
                { name: "Tripay", ok: serverReadiness.payment.TRIPAY },
              ],
            },
            {
              title: "Ekspedisi & Ongkir",
              items: [
                { name: "Biteship", ok: serverReadiness.shipping.BITESHIP },
                { name: "RajaOngkir", ok: serverReadiness.shipping.RAJAONGKIR },
              ],
            },
            {
              title: "Otomasi WA / SMS",
              items: [
                { name: "Fonnte", ok: serverReadiness.messaging.FONNTE },
                { name: "Wablas", ok: serverReadiness.messaging.WABLAS },
                { name: "Zenziva", ok: serverReadiness.messaging.ZENZIVA },
              ],
            },
            {
              title: "Email Marketing",
              items: [
                { name: "Resend", ok: serverReadiness.email.RESEND },
                { name: "Mailchimp", ok: serverReadiness.email.MAILCHIMP },
              ],
            },
            {
              title: "CAPI & CRM Sync",
              items: [
                { name: "Meta CAPI", ok: serverReadiness.marketing.META_CAPI },
                { name: "TikTok CAPI", ok: serverReadiness.marketing.TIKTOK_EVENTS_API },
                { name: "CRM Webhook", ok: serverReadiness.marketing.CRM_WEBHOOK },
              ],
            },
          ].map((grp) => (
            <div
              key={grp.title}
              className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2"
            >
              <div className="text-[11px] font-extrabold text-[#102850]">
                {grp.title}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((it) => (
                  <span
                    key={it.name}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      it.ok
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white text-slate-500 border-slate-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        it.ok ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                    {it.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Stores */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#102850]">
              Pendaftaran Toko Terbaru
            </h2>
            <Link
              href="/master-admin/stores"
              className="text-xs font-bold text-[#F07418] hover:underline"
            >
              Lihat Semua &rarr;
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentStores.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada toko terdaftar.
              </div>
            ) : (
              recentStores.map((store) => (
                <div
                  key={store.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {store.name}
                      </span>
                      {store.isVerified && (
                        <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {store.owner.email} · {store._count.products} produk ·{" "}
                      {store._count.orders} order
                    </div>
                  </div>
                  <Link
                    href={`/s/${store.slug}`}
                    target="_blank"
                    className="p-2 rounded-lg text-slate-400 hover:text-[#102850] hover:bg-slate-100 shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#102850]">
              Transaksi Platform Terbaru
            </h2>
            <Link
              href="/master-admin/orders"
              className="text-xs font-bold text-[#F07418] hover:underline"
            >
              Lihat Semua &rarr;
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentOrders.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada transaksi.
              </div>
            ) : (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                      <span>
                        {order.orderCode} · {order.customerName}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                          order.channel === "POS"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-sky-100 text-sky-800"
                        }`}
                      >
                        {order.channel}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {order.store.name} · {formatDateTimeID(order.createdAt)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-slate-900">
                      {formatRupiah(order.totalAmount)}
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
