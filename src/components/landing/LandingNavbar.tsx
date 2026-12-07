"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Menu, Shield, Store, X } from "lucide-react";

interface LandingNavbarProps {
  platformName: string;
  logoUrl: string | null;
  primaryColor: string;
  userRole: string | null;
}

export default function LandingNavbar({
  platformName,
  logoUrl,
  primaryColor,
  userRole,
}: LandingNavbarProps) {
  const [open, setOpen] = useState(false);

  const ctaHref =
    userRole === "MASTER_ADMIN"
      ? "/master-admin"
      : userRole === "STORE_OWNER"
      ? "/dashboard"
      : "/login";

  const ctaLabel =
    userRole === "MASTER_ADMIN"
      ? "Panel Master Admin"
      : userRole === "STORE_OWNER"
      ? "Dashboard Toko"
      : "Masuk / Buka Toko Gratis";

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-red-100/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={platformName}
                className="w-10 h-10 rounded-full object-cover border border-red-100"
              />
            ) : (
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
                style={{ backgroundColor: primaryColor }}
              >
                <Store className="w-5 h-5" />
              </span>
            )}
            <span
              className="text-xl font-extrabold tracking-tight"
              style={{ color: primaryColor }}
            >
              {platformName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <a
              href="#beranda"
              className="hover:text-red-600 transition-colors"
            >
              Beranda
            </a>
            <a
              href="#eksplor-toko"
              className="hover:text-red-600 transition-colors"
            >
              Eksplor Toko
            </a>
            <a
              href="#tentang-kami"
              className="hover:text-red-600 transition-colors"
            >
              Tentang Kami
            </a>
            <a
              href="#kontak"
              className="hover:text-red-600 transition-colors"
            >
              Kontak
            </a>
          </nav>

          {/* CTA Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-white shadow-md hover:opacity-95 active:scale-[0.98] transition-all"
              style={{ backgroundColor: primaryColor }}
            >
              {userRole === "MASTER_ADMIN" ? (
                <Shield className="w-4 h-4" />
              ) : userRole === "STORE_OWNER" ? (
                <LayoutDashboard className="w-4 h-4" />
              ) : null}
              <span>{ctaLabel}</span>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3 shadow-lg">
          <a
            href="#beranda"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-700"
          >
            Beranda
          </a>
          <a
            href="#eksplor-toko"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-700"
          >
            Eksplor Toko
          </a>
          <a
            href="#tentang-kami"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-700"
          >
            Tentang Kami
          </a>
          <a
            href="#kontak"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-700"
          >
            Kontak
          </a>
          <Link
            href={ctaHref}
            onClick={() => setOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-bold text-white"
            style={{ backgroundColor: primaryColor }}
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </header>
  );
}

