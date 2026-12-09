"use client";

import React, { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { Barcode, Printer } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface BarcodeProduct {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  rackLocation: string | null;
  price: number;
}

function BarcodeSvg({ value }: { value: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const isEan13 = /^\d{13}$/.test(value);
    try {
      JsBarcode(svgRef.current, value, {
        format: isEan13 ? "EAN13" : "CODE128",
        width: 1.6,
        height: 44,
        displayValue: true,
        fontSize: 11,
        margin: 4,
      });
    } catch {
      JsBarcode(svgRef.current, value, {
        format: "CODE128",
        width: 1.5,
        height: 44,
        displayValue: true,
        fontSize: 11,
        margin: 4,
      });
    }
  }, [value]);

  return <svg ref={svgRef} className="mx-auto max-w-full" />;
}

export default function PosBarcodesClient({
  storeName,
  products,
}: {
  storeName: string;
  products: BarcodeProduct[];
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    products.map((p) => p.id)
  );
  const [copies, setCopies] = useState(1);

  function toggleProduct(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const labels = products
    .filter((p) => selectedIds.includes(p.id))
    .flatMap((p) =>
      Array.from({ length: copies }).map((_, idx) => ({
        ...p,
        key: `${p.id}-${idx}`,
        code: p.barcode || p.sku || p.id.slice(-10).toUpperCase(),
      }))
    );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Barcode className="w-5 h-5 text-[#F07418]" />
            <span>Generator &amp; Cetak Label Barcode</span>
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Otomatis mendukung format EAN-13 (13 digit) maupun Code128 untuk stiker harga rak &amp; produk.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
            <span>Jumlah per produk:</span>
            <input
              type="number"
              min={1}
              max={20}
              value={copies}
              onChange={(e) =>
                setCopies(Math.max(1, Math.min(20, Number(e.target.value || 1))))
              }
              className="w-16 px-2.5 py-1.5 rounded-xl border border-slate-200 text-center font-bold"
            />
          </label>

          <button
            type="button"
            disabled={labels.length === 0}
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F07418] text-white text-xs font-bold shadow-md disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak ({labels.length} Label)</span>
          </button>
        </div>
      </div>

      {/* Product Selector */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap gap-2 print:hidden">
        {products.map((p) => {
          const active = selectedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggleProduct(p.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                active
                  ? "bg-[#102850] text-white border-[#102850]"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Printable Sticker Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 print:grid-cols-3 print:gap-2">
        {labels.map((label) => (
          <div
            key={label.key}
            className="bg-white rounded-2xl border border-dashed border-slate-300 p-3 text-center space-y-1 print:rounded-none"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
              {storeName}
              {label.rackLocation ? ` · ${label.rackLocation}` : ""}
            </div>
            <div className="text-xs font-extrabold text-slate-900 truncate">
              {label.name}
            </div>
            <div className="text-sm font-extrabold text-[#F07418]">
              {formatRupiah(label.price)}
            </div>
            <div className="pt-1">
              <BarcodeSvg value={label.code} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

