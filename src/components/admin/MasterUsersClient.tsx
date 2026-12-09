"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  RefreshCw,
  Search,
  Shield,
  Store,
  Trash2,
  Users,
} from "lucide-react";
import { formatDateTimeID } from "@/lib/format";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "ADMIN" | "MERCHANT" | "STAFF";
  authMethod: string;
  storeName: string | null;
  storeSlug: string | null;
  storeActive: boolean | null;
  createdAt: string;
}

export default function MasterUsersClient({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminUserItem[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "MERCHANT" | "STAFF">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Real-time auto-refresh every 45 seconds only while tab is visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [router]);

  function handleManualRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  }

  async function changeRole(userId: string, nextRole: "ADMIN" | "MERCHANT" | "STAFF") {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/master-admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(user: AdminUserItem) {
    const confirmed = window.confirm(
      `Hapus permanen akun "${user.name}" (${user.email})?${
        user.storeName
          ? `\n\nPerhatian: Toko "${user.storeName}" beserta produk dan riwayat pesanannya juga akan ikut terhapus.`
          : ""
      }`
    );
    if (!confirmed) return;

    setBusyId(user.id);
    try {
      const res = await fetch(`/api/master-admin/users/${user.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Gagal menghapus akun pengguna.");
      }
    } finally {
      setBusyId(null);
    }
  }

  const users = initialUsers;

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.storeName ?? "").toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Daftar Pengguna Terdaftar
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau seluruh akun pendaftar (Google OAuth &amp; Email) beserta toko dan role RBAC secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Sinkronkan</span>
          </button>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, toko..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: "ALL", label: `Semua (${users.length})` },
            {
              id: "MERCHANT",
              label: `Merchant (${users.filter((u) => u.role === "MERCHANT").length})`,
            },
            {
              id: "STAFF",
              label: `Staff POS (${users.filter((u) => u.role === "STAFF").length})`,
            },
            {
              id: "ADMIN",
              label: `Admin (${users.filter((u) => u.role === "ADMIN").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setRoleFilter(tab.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              roleFilter === tab.id
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Pengguna</th>
                <th className="py-3.5 px-4">Metode Daftar</th>
                <th className="py-3.5 px-4">Toko</th>
                <th className="py-3.5 px-4">Terdaftar</th>
                <th className="py-3.5 px-5 text-right">Role RBAC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-slate-400 text-xs"
                  >
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Belum ada pengguna ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-slate-600">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            user.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            {user.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          user.authMethod === "Google OAuth"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.authMethod}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {user.storeSlug ? (
                        <Link
                          href={`/s/${user.storeSlug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#102850] hover:text-[#F07418] transition-colors"
                        >
                          <Store className="w-3.5 h-3.5 text-[#F07418]" />
                          <span>{user.storeName}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </Link>
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">
                          {user.role === "ADMIN"
                            ? "Administrator Platform"
                            : "Belum terhubung toko"}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                      {formatDateTimeID(user.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {user.id === currentAdminId ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#102850] text-white">
                          <Shield className="w-3 h-3 text-[#F07418]" />
                          <span>ADMIN (Anda)</span>
                        </span>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-2">
                          <select
                            value={user.role}
                            disabled={busyId === user.id}
                            onChange={(e) =>
                              changeRole(
                                user.id,
                                e.target.value as "ADMIN" | "MERCHANT" | "STAFF"
                              )
                            }
                            className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-800 cursor-pointer"
                          >
                            <option value="MERCHANT">MERCHANT</option>
                            <option value="STAFF">STAFF</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                          <button
                            type="button"
                            disabled={busyId === user.id}
                            onClick={() => deleteUser(user)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                            title={`Hapus akun ${user.email}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      )}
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

