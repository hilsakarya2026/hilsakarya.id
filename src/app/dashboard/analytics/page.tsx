import React from "react";
import { redirect } from "next/navigation";
import { BarChart3, Filter, MapPin, TrendingUp, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function DashboardAnalyticsPage() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store) {
    redirect("/login");
  }

  const [orders, expenses, orderItems, csAgents] = await Promise.all([
    prisma.order.findMany({
      where: { storeId: ctx.store.id },
      orderBy: { createdAt: "desc" },
      take: 5000,
      select: {
        status: true,
        paymentStatus: true,
        channel: true,
        totalAmount: true,
        discountAmount: true,
        destinationCity: true,
        isRts: true,
        csAgentId: true,
      },
    }),
    prisma.expense.findMany({
      where: { storeId: ctx.store.id },
      select: { category: true, amount: true },
    }),
    prisma.orderItem.findMany({
      where: {
        order: {
          storeId: ctx.store.id,
          status: { not: "CANCELLED" },
          isRts: false,
        },
      },
      select: {
        quantity: true,
        product: { select: { costPrice: true } },
      },
    }),
    prisma.csAgent.findMany({
      where: { storeId: ctx.store.id },
      select: { id: true, name: true, assignedCount: true },
    }),
  ]);

  const totalOrders = orders.length;
  const paidOrders = orders.filter(
    (o) =>
      o.paymentStatus === "PAID" ||
      o.status === "CONFIRMED" ||
      o.status === "SHIPPED" ||
      o.status === "COMPLETED"
  ).length;
  const shippedOrders = orders.filter(
    (o) => o.status === "SHIPPED" || o.status === "COMPLETED"
  ).length;
  const completedOrders = orders.filter((o) => o.status === "COMPLETED").length;
  const rtsOrders = orders.filter((o) => o.isRts).length;

  const validOrders = orders.filter(
    (o) => o.status !== "CANCELLED" && !o.isRts
  );
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCogs = orderItems.reduce(
    (s, i) => s + i.quantity * (i.product?.costPrice ?? 0),
    0
  );
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRevenue - totalCogs - totalExpenses;

  // Demografis Kota Pembeli
  const cityCounts = new Map<string, { orders: number; revenue: number }>();
  for (const o of validOrders) {
    const city = (o.destinationCity || "Kasir Toko / Lokal").trim();
    const cur = cityCounts.get(city) ?? { orders: 0, revenue: 0 };
    cur.orders += 1;
    cur.revenue += o.totalAmount;
    cityCounts.set(city, cur);
  }
  const topCities = Array.from(cityCounts.entries())
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 6);

  // Performa Tim CS — single-pass O(N) Map aggregation (excludes RTS from closed revenue)
  const csStatsMap = new Map<
    string,
    { total: number; closed: number; revenue: number }
  >();
  for (const o of orders) {
    if (!o.csAgentId) continue;
    const cur = csStatsMap.get(o.csAgentId) ?? {
      total: 0,
      closed: 0,
      revenue: 0,
    };
    cur.total += 1;
    if (
      !o.isRts &&
      (o.status === "CONFIRMED" ||
        o.status === "SHIPPED" ||
        o.status === "COMPLETED")
    ) {
      cur.closed += 1;
      cur.revenue += o.totalAmount;
    }
    csStatsMap.set(o.csAgentId, cur);
  }

  const csPerf = csAgents.map((agent) => {
    const stat = csStatsMap.get(agent.id) ?? {
      total: 0,
      closed: 0,
      revenue: 0,
    };
    const rate =
      stat.total > 0 ? Math.round((stat.closed / stat.total) * 100) : 0;
    return {
      id: agent.id,
      name: agent.name,
      total: stat.total,
      closed: stat.closed,
      rate,
      revenue: stat.revenue,
    };
  });

  const pct = (part: number, whole: number) =>
    whole > 0 ? Math.round((part / whole) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Smart Reporting &amp; Funnel Analytics
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Laporan real-time efektivitas funnel, profitabilitas HPP, sebaran kota
          pembeli, dan performa tim CS Anda.
        </p>
      </div>

      {/* Profit & Margin Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Total Omzet</div>
          <div className="text-xl sm:text-2xl font-black text-[#102850] mt-1">
            Rp {totalRevenue.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Total HPP Modal</div>
          <div className="text-xl sm:text-2xl font-black text-slate-700 mt-1">
            Rp {totalCogs.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">
            Pengeluaran &amp; Iklan
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#F07418] mt-1">
            Rp {totalExpenses.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="bg-[#102850] text-white rounded-2xl p-5 shadow-md">
          <div className="text-xs font-bold text-white/75 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#F07418]" />
            <span>Net Profit Aktual</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#FFB37A] mt-1">
            Rp {netProfit.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Funnel Effectiveness */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-base font-extrabold text-[#102850]">
          <Filter className="w-4 h-4 text-[#F07418]" />
          <span>Funnel Effectiveness (Konversi Pesanan)</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Total Order Masuk", count: totalOrders, ratio: 100, color: "#102850" },
            { label: "Terbayar / Confirmed", count: paidOrders, ratio: pct(paidOrders, totalOrders), color: "#0EA5E9" },
            { label: "Sudah Dikirim", count: shippedOrders, ratio: pct(shippedOrders, totalOrders), color: "#F07418" },
            { label: "Selesai (Completed)", count: completedOrders, ratio: pct(completedOrders, totalOrders), color: "#16A34A" },
            { label: "Paket RTS", count: rtsOrders, ratio: pct(rtsOrders, totalOrders), color: "#E11D48" },
          ].map((stage) => (
            <div
              key={stage.label}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5"
            >
              <div className="text-[11px] font-bold text-slate-500">
                {stage.label}
              </div>
              <div
                className="text-2xl font-black"
                style={{ color: stage.color }}
              >
                {stage.ratio}%
              </div>
              <div className="text-xs font-semibold text-slate-600">
                {stage.count.toLocaleString("id-ID")} transaksi
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Laporan Demografis Kota */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-extrabold text-[#102850]">
            <MapPin className="w-4 h-4 text-[#F07418]" />
            <span>Laporan Demografis Kota Pembeli</span>
          </div>

          {topCities.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada data wilayah transaksi.
            </p>
          ) : (
            <div className="space-y-3">
              {topCities.map(([city, info]) => {
                const share = pct(info.revenue, totalRevenue);
                return (
                  <div key={city} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[#102850]">{city}</span>
                      <span className="text-slate-600">
                        {info.orders} order · Rp{" "}
                        {info.revenue.toLocaleString("id-ID")} ({share}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F07418]"
                        style={{ width: `${Math.max(4, share)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Performa Tim CS */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-extrabold text-[#102850]">
            <Users className="w-4 h-4 text-[#F07418]" />
            <span>Performa Tim Customer Service</span>
          </div>

          {csPerf.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada tim CS terdaftar. Tambahkan staf di menu Tim CS &amp;
              Rotator.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {csPerf.map((row) => (
                <div
                  key={row.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-extrabold text-[#102850]">
                      {row.name}
                    </div>
                    <div className="text-slate-500">
                      {row.closed}/{row.total} closing ({row.rate}%)
                    </div>
                  </div>
                  <div className="font-black text-[#F07418] inline-flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Rp {row.revenue.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

