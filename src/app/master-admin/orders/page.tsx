import Link from "next/link";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MasterAdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      store: { select: { name: true, slug: true } },
      items: {
        include: {
          product: { select: { name: true } },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Monitor Pesanan Lintas Toko
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Pantau seluruh transaksi pembeli yang terjadi di platform.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Order</th>
                <th className="py-3.5 px-4">Toko</th>
                <th className="py-3.5 px-4">Pembeli</th>
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">Total & Metode</th>
                <th className="py-3.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-400 text-xs"
                  >
                    <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Belum ada pesanan di platform.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-xs text-slate-400">
                        {formatDateTimeID(order.createdAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/s/${order.store.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline"
                      >
                        <span>{order.store.name}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {order.customerName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {order.customerPhone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {order.items
                        .map((i) => `${i.product.name} (${i.quantity}x)`)
                        .join(", ")}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">
                        {formatRupiah(order.totalAmount)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {order.paymentMethod}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

