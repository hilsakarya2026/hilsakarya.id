import Link from "next/link";
import {
  BadgeCheck,
  DollarSign,
  ExternalLink,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getLandingConfig } from "@/lib/landing";
import { formatDateTimeID, formatRupiah } from "@/lib/format";
import MaintenanceToggleCard from "@/components/admin/MaintenanceToggleCard";

export const dynamic = "force-dynamic";

export default async function MasterAdminOverviewPage() {
  const [
    totalStores,
    verifiedStores,
    totalUsers,
    totalOrders,
    gmvAgg,
    recentStores,
    recentOrders,
    landingConfig,
  ] = await Promise.all([
    prisma.store.count(),
    prisma.store.count({ where: { isVerified: true } }),
    prisma.user.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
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
      sub: "Akumulasi order non-batal",
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Pesanan",
      value: totalOrders.toLocaleString("id-ID"),
      sub: "Seluruh merchant aktif",
      icon: ShoppingBag,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Pengguna",
      value: totalUsers.toLocaleString("id-ID"),
      sub: "Master Admin & Merchant",
      icon: Users,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Ringkasan Platform
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau performa seluruh toko, GMV, dan kelola tampilan beranda CMS.
          </p>
        </div>
        <Link
          href="/master-admin/landing-cms"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#F07418] hover:opacity-95 text-white text-xs font-extrabold shadow-sm transition"
        >
          Edit Landing Page CMS
        </Link>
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
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-400 mt-1">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Stores */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">
              Pendaftaran Toko Terbaru
            </h2>
            <Link
              href="/master-admin/stores"
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Lihat Semua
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
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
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
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">
              Transaksi Platform Terbaru
            </h2>
            <Link
              href="/master-admin/orders"
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Lihat Semua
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
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {order.orderCode} · {order.customerName}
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

