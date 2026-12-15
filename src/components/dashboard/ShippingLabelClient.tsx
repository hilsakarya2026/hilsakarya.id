"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import JsBarcode from "jsbarcode";
import { ArrowLeft, Printer } from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/format";

interface ShippingLabelProps {
  store: {
    name: string;
    whatsappNumber: string;
    originCity: string;
  };
  order: {
    orderCode: string;
    customerName: string;
    customerPhone: string;
    destinationCity: string;
    shippingAddress: string;
    notes: string;
    courier: string;
    shippingService: string;
    trackingNumber: string;
    paymentMethod: string;
    totalAmount: number;
    totalWeightGrams: number;
    createdAt: string;
    items: { name: string; sku: string; quantity: number }[];
  };
}

export default function ShippingLabelClient({
  store,
  order,
}: ShippingLabelProps) {
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const barcodeValue = order.trackingNumber || order.orderCode;

  useEffect(() => {
    if (!barcodeRef.current) return;
    try {
      JsBarcode(barcodeRef.current, barcodeValue, {
        format: "CODE128",
        width: 1.8,
        height: 48,
        displayValue: true,
        fontSize: 12,
        margin: 4,
      });
    } catch {
      // ignore invalid barcode characters
    }
  }, [barcodeValue]);

  const isCod = order.paymentMethod === "COD";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Pesanan</span>
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#102850] text-white text-xs font-extrabold hover:opacity-95 cursor-pointer shadow"
        >
          <Printer className="w-4 h-4 text-[#F07418]" />
          <span>Cetak Label Paket (A6 / Thermal)</span>
        </button>
      </div>

      {/* Printable 100x150mm Shipping Label */}
      <div className="max-w-[420px] mx-auto bg-white border-2 border-slate-900 rounded-xl p-5 text-slate-900 shadow-sm print:shadow-none print:border-black print:mx-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
          <div>
            <div className="text-sm font-black tracking-tight uppercase">
              HILSAKARYA.ID
            </div>
            <div className="text-[10px] font-bold text-slate-600">
              {order.orderCode}
            </div>
          </div>
          <div className="text-right">
            <div className="text-base font-black uppercase">
              {order.courier}
            </div>
            <div className="text-[10px] font-bold uppercase text-slate-600">
              {order.shippingService} · {order.totalWeightGrams}g
            </div>
          </div>
        </div>

        {/* Barcode */}
        <div className="py-3 border-b border-dashed border-slate-400 flex flex-col items-center">
          <svg ref={barcodeRef} className="max-w-full" />
        </div>

        {/* COD vs NON-COD Banner */}
        <div
          className={`my-3 py-2 px-3 rounded-lg border-2 text-center ${
            isCod
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-900 bg-slate-50 text-slate-900"
          }`}
        >
          <div className="text-xs font-black tracking-wider uppercase">
            {isCod
              ? `COD — TAGIH KE PENERIMA: ${formatRupiah(order.totalAmount)}`
              : `NON-COD (${order.paymentMethod}) — JANGAN TAGIH`}
          </div>
        </div>

        {/* Recipient & Sender */}
        <div className="grid grid-cols-1 gap-3 border-b border-dashed border-slate-400 pb-3 text-xs">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              PENERIMA:
            </div>
            <div className="text-sm font-black">{order.customerName}</div>
            <div className="font-mono font-bold">{order.customerPhone}</div>
            <div className="mt-0.5 leading-snug">
              {order.shippingAddress}
              {order.destinationCity ? `, ${order.destinationCity}` : ""}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              PENGIRIM:
            </div>
            <div className="font-extrabold">
              {store.name} ({store.originCity})
            </div>
            <div className="font-mono text-[11px]">{store.whatsappNumber}</div>
          </div>
        </div>

        {/* Items */}
        <div className="pt-3 text-[11px] space-y-1">
          <div className="font-black uppercase tracking-wider text-[10px] text-slate-500">
            ISI PAKET ({order.items.reduce((s, i) => s + i.quantity, 0)} item):
          </div>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between gap-2">
              <span className="font-semibold">
                • {item.name} {item.sku !== "-" ? `[${item.sku}]` : ""}
              </span>
              <span className="font-black shrink-0">{item.quantity}x</span>
            </div>
          ))}
          {order.notes && (
            <div className="pt-1.5 text-[10px] font-bold">
              Catatan: {order.notes}
            </div>
          )}
          <div className="pt-2 text-[9px] text-slate-500 text-right">
            Dicetak: {formatDateTimeID(order.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
}

