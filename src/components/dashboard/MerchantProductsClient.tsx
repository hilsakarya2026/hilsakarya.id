"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface MerchantProductItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  rackLocation: string | null;
  costPrice: number;
  price: number;
  stock: number;
  category: string;
  imageUrl: string | null;
  badge: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface MerchantProductsClientProps {
  storeSlug?: string;
  initialProducts: MerchantProductItem[];
  themeColor: string;
}

const emptyForm = {
  name: "",
  description: "",
  sku: "",
  barcode: "",
  rackLocation: "",
  costPrice: "0",
  price: "25000",
  stock: "20",
  category: "Umum",
  imageUrl: "",
  badge: "",
  isActive: true,
  sortOrder: "0",
};

export default function MerchantProductsClient({
  storeSlug,
  initialProducts,
  themeColor,
}: MerchantProductsClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(p: MerchantProductItem) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description ?? "",
      sku: p.sku ?? "",
      barcode: p.barcode ?? "",
      rackLocation: p.rackLocation ?? "",
      costPrice: String(p.costPrice ?? 0),
      price: String(p.price),
      stock: String(p.stock),
      category: p.category,
      imageUrl: p.imageUrl ?? "",
      badge: p.badge ?? "",
      isActive: p.isActive,
      sortOrder: String(p.sortOrder),
    });
    setError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name,
      description: form.description || null,
      sku: form.sku || null,
      barcode: form.barcode || null,
      rackLocation: form.rackLocation || null,
      costPrice: Number(form.costPrice || 0),
      price: Number(form.price),
      stock: Number(form.stock),
      category: form.category || "Umum",
      imageUrl: form.imageUrl || null,
      badge: form.badge || null,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder || 0),
    };

    try {
      const url = editingId
        ? `/api/dashboard/products/${editingId}`
        : "/api/dashboard/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan produk.");
        setSaving(false);
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product : p))
        );
      } else {
        setProducts((prev) => [data.product, ...prev]);
      }
      setModalOpen(false);
    } catch {
      setError("Koneksi terganggu.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: MerchantProductItem) {
    const res = await fetch(`/api/dashboard/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? data.product : item))
      );
    }
  }

  async function handleDelete(p: MerchantProductItem) {
    if (!confirm(`Hapus produk "${p.name}"?`)) return;
    const res = await fetch(`/api/dashboard/products/${p.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      if (data.archived) {
        setProducts((prev) =>
          prev.map((item) => (item.id === p.id ? data.product : item))
        );
      } else {
        setProducts((prev) => prev.filter((item) => item.id !== p.id));
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Produk & Katalog
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tambah, ubah harga/stok, dan atur visibilitas produk di etalase Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md cursor-pointer"
          style={{ backgroundColor: themeColor }}
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </button>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            Belum ada produk di katalog Anda.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
            style={{ backgroundColor: themeColor }}
          >
            <Plus className="w-4 h-4" />
            <span>Buat Produk Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <div
              key={product.id}
              className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col ${
                product.isActive
                  ? "border-slate-200"
                  : "border-slate-200 opacity-65"
              }`}
            >
              <div className="h-44 bg-slate-100 relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ShoppingBag className="w-10 h-10" />
                  </div>
                )}
                {product.badge && (
                  <span
                    className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: themeColor }}
                  >
                    {product.badge}
                  </span>
                )}
                <span
                  className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    product.isActive
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-700 text-white"
                  }`}
                >
                  {product.isActive ? "Aktif" : "Tersembunyi"}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <div className="text-[11px] font-bold text-slate-400">
                  {product.category}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5 line-clamp-1">
                  {product.name}
                </h3>
                <div className="mt-1 flex items-center justify-between">
                  <span
                    className="text-sm font-extrabold"
                    style={{ color: themeColor }}
                  >
                    {formatRupiah(product.price)}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Stok: {product.stock}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  {storeSlug && (
                    <Link
                      href={`/p/${storeSlug}/${product.slug}`}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-[11px] font-extrabold text-[#c95605]"
                      title="Buka Sales Page & Checkout 1-Halaman Produk"
                    >
                      <span>Sales</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleActive(product)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title={
                      product.isActive ? "Sembunyikan" : "Tampilkan di toko"
                    }
                  >
                    {product.isActive ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="p-2 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? "Edit Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Boba Brown Sugar Large"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="HK-001"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Barcode
                  </label>
                  <input
                    type="text"
                    value={form.barcode}
                    onChange={(e) =>
                      setForm({ ...form, barcode: e.target.value })
                    }
                    placeholder="8991234567890"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lokasi Rak
                  </label>
                  <input
                    type="text"
                    value={form.rackLocation}
                    onChange={(e) =>
                      setForm({ ...form, rackLocation: e.target.value })
                    }
                    placeholder="Rak A-01"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    HPP / Modal
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm({ ...form, costPrice: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Jual *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stok *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="Minuman / Fashion / Jasa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Badge Label (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    placeholder="Terlaris / Promo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  URL Foto Produk (Opsional)
                </label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                    className="rounded"
                  />
                  <span>Tampilkan langsung di etalase</span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-white shadow-md cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: themeColor }}
                >
                  {saving ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

