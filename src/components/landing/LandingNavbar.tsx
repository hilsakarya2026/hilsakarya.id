"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";

interface SubLink {
  label: string;
  href: string;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  matchPrefixes: string[];
  subLinks?: SubLink[];
}

interface LandingNavbarProps {
  platformName: string;
  primaryColor: string;
  hotline: string;
  userRole: string | null;
}

const ACCENT_ORANGE = "#F07418";

const TENTANG_SUBLINKS: SubLink[] = [
  { label: "Kisah Kami", href: "/tentang" },
  { label: "Sejarah & Visi", href: "/tentang/sejarah-visi" },
  { label: "Slogan & Logo", href: "/tentang/slogan-logo" },
  { label: "Budaya", href: "/tentang/budaya" },
  { label: "CSR & Kontak", href: "/tentang/kontak" },
];

export default function LandingNavbar({
  platformName,
  primaryColor,
  hotline,
  userRole,
}: LandingNavbarProps) {
  const pathname = usePathname() || "/";
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const joinHref =
    userRole === "ADMIN"
      ? "/master-admin"
      : userRole === "STAFF"
      ? "/pos"
      : userRole === "MERCHANT"
      ? "/dashboard"
      : "/register";

  const navItems: NavItem[] = [
    {
      id: "fitur",
      label: "Fitur",
      href: "/fitur",
      matchPrefixes: ["/fitur", "/toko-online", "/kasir-pos"],
      subLinks: [
        { label: "Ringkasan Fitur", href: "/fitur" },
        { label: "Toko Online", href: "/toko-online" },
        { label: "Form Order Cepat", href: "/toko-online/form-order" },
        { label: "Kasir POS Offline", href: "/kasir-pos" },
        { label: "Stok & Barcode", href: "/kasir-pos/stok" },
        { label: "Laporan Laba", href: "/kasir-pos/laporan" },
      ],
    },
    {
      id: "harga",
      label: "Harga",
      href: "/harga",
      matchPrefixes: ["/harga", "/mulai"],
      subLinks: [
        { label: "Paket & Biaya", href: "/harga" },
        { label: "Daftar Toko Gratis", href: "/register" },
        { label: "Masuk Pemilik Toko", href: "/login" },
        { label: "FAQ & Anti-Penipuan", href: "/bantuan/anti-penipuan" },
      ],
    },
    {
      id: "etalase",
      label: "Etalase",
      href: "/etalase",
      matchPrefixes: ["/etalase", "/toko"],
      subLinks: [
        { label: "Toko Unggulan", href: "/etalase" },
        { label: "Produk Pilihan", href: "/etalase/produk" },
        { label: "Direktori Lengkap", href: "/toko" },
      ],
    },
    {
      id: "blog",
      label: "Blog",
      href: "/blog",
      matchPrefixes: ["/blog"],
    },
    {
      id: "bantuan",
      label: "Help Center",
      href: "/bantuan",
      matchPrefixes: ["/bantuan"],
      subLinks: [
        { label: "Panduan & FAQ", href: "/bantuan" },
        { label: "Anti-Penipuan", href: "/bantuan/anti-penipuan" },
        { label: "Hubungi Kami", href: "/tentang/kontak" },
      ],
    },
    {
      id: "tentang",
      label: "Tentang Kami",
      href: "/tentang",
      matchPrefixes: ["/tentang"],
      subLinks: TENTANG_SUBLINKS,
    },
  ];

  const isRouteMatch = (prefixes: string[]) =>
    prefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  const activeNav = navItems.find((item) => isRouteMatch(item.matchPrefixes));
  const hoveredNav = navItems.find((item) => item.id === hoveredId);
  const hoveredSubLinks: SubLink[] | null = hoveredNav?.subLinks ?? null;
  const isSubBarOpen = Boolean(hoveredSubLinks && hoveredSubLinks.length > 0);

  return (
    <div
      className="sticky top-0 z-50"
      onMouseLeave={() => setHoveredId(null)}
    >
      {/* Main Corporate Navbar — seamless white at top, frosted translucent when scrolled */}
      <header
        className={`transition-all duration-300 ${
          scrolled ? "bg-white/65 backdrop-blur-md" : "bg-white"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[70px] gap-4">
            {/* Left Brand Logo Lockup (Transparent PNG) */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <img
                src="/logo-mark.png"
                alt={platformName}
                className="w-11 h-11 object-contain transition-transform group-hover:scale-105"
              />
              <div className="leading-none">
                <div
                  className="text-base sm:text-lg font-extrabold tracking-tight uppercase"
                  style={{ color: primaryColor }}
                >
                  {platformName}
                </div>
                <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-slate-500 mt-0.5">
                  KARYA &amp; SOLUSI
                </div>
              </div>
            </Link>

            {/* Center 6-Item Navigation (Lively hover with springy bird icon + morph underline, zero layout-shift) */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-7">
              {navItems.map((item) => {
                const isRouteActive = activeNav?.id === item.id;
                const isHovered = hoveredId === item.id;
                const showBird = isHovered || (!hoveredId && isRouteActive);
                const isOrange = isHovered || isRouteActive;

                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setHoveredId(item.id)}
                    className="relative py-5"
                  >
                    <Link
                      href={item.href}
                      className={`group relative inline-flex items-center gap-1.5 px-2 py-1.5 rounded-full text-[13.5px] font-semibold whitespace-nowrap transition-all duration-300 ease-out ${
                        isHovered ? "-translate-y-0.5 bg-orange-50/70" : ""
                      }`}
                      style={{
                        color: isOrange ? ACCENT_ORANGE : "#334155",
                      }}
                    >
                      <span
                        className="inline-flex items-center justify-center w-4 h-4 shrink-0"
                        style={{
                          opacity: showBird ? 1 : 0,
                          transform: showBird
                            ? "scale(1.1) rotate(0deg) translateY(0px)"
                            : "scale(0.45) rotate(-18deg) translateY(3px)",
                          transition:
                            "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        }}
                        aria-hidden="true"
                      >
                        <img
                          src="/logo-mark.png"
                          alt=""
                          className="w-4 h-4 object-contain"
                        />
                      </span>
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full origin-center transition-all duration-300 ease-out"
                        style={{
                          backgroundColor: ACCENT_ORANGE,
                          transform: showBird ? "scaleX(1)" : "scaleX(0)",
                          opacity: showBird ? 1 : 0,
                        }}
                      />
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Right Hotline Widget (Preserved visual styling, routes to /tentang/kontak) */}
            <div className="hidden lg:flex items-center shrink-0">
              <Link
                href="/tentang/kontak"
                className="flex items-center gap-2.5 group"
                title="Hotline Resmi"
              >
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105"
                  style={{ backgroundColor: ACCENT_ORANGE }}
                >
                  <Phone className="w-4 h-4 fill-current" />
                </span>
                <div className="leading-tight">
                  <div className="text-[11px] font-medium text-slate-500">
                    Miliki Toko {platformName}
                  </div>
                  <div
                    className="text-sm font-extrabold tracking-tight"
                    style={{ color: primaryColor }}
                  >
                    {hotline}
                  </div>
                </div>
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width Hover-Driven Navy Sub-Navbar Strip (Smooth overlay, hidden when not hovering) */}
      <div
        className={`hidden lg:block absolute left-0 right-0 top-full w-full shadow-lg transition-all duration-300 ease-out origin-top ${
          isSubBarOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
        style={{ backgroundColor: primaryColor }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-12 flex items-center justify-center gap-8 xl:gap-11 overflow-x-auto">
            {(hoveredSubLinks ?? []).map((sub) => {
              const isSubActive = pathname === sub.href;
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  onClick={() => setHoveredId(null)}
                  className={`text-xs transition-colors duration-200 whitespace-nowrap ${
                    isSubActive
                      ? "font-extrabold text-[#F07418]"
                      : "font-medium text-white/90 hover:text-[#F07418]"
                  }`}
                >
                  {sub.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-4 space-y-2 shadow-xl max-h-[80vh] overflow-y-auto">
          {navItems.map((item) => {
            const subList = item.subLinks;
            const hasSub = Boolean(subList?.length);
            const isActive = activeNav?.id === item.id;
            const isExpanded =
              expandedMobileId === item.id ||
              (expandedMobileId === null && isActive && hasSub);

            return (
              <div key={item.id} className="border-b border-slate-100 pb-2">
                <div className="flex items-center justify-between">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-2 text-sm font-bold flex-1 inline-flex items-center gap-2"
                    style={{ color: isActive ? ACCENT_ORANGE : "#1E293B" }}
                  >
                    {isActive && (
                      <img
                        src="/logo-mark.png"
                        alt=""
                        aria-hidden="true"
                        className="w-4 h-4 object-contain"
                      />
                    )}
                    <span>{item.label}</span>
                  </Link>
                  {hasSub && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileId(isExpanded ? "" : item.id)
                      }
                      className="p-1.5 text-slate-500"
                      aria-label={`Buka sub-menu ${item.label}`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {hasSub && isExpanded && (
                  <div className="pl-3 pb-2 space-y-1.5">
                    {subList!.map((sub) => {
                      const isSubActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block py-1 text-xs transition-colors ${
                            isSubActive
                              ? "font-extrabold text-[#F07418]"
                              : "font-semibold text-slate-500 hover:text-slate-900"
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-3 flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={userRole ? joinHref : "/login"}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-4 rounded-full text-center text-xs font-extrabold border border-slate-200 text-[#102850] bg-white"
              >
                {userRole ? "Dashboard" : "Masuk / Login"}
              </Link>
              {!userRole && (
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-full text-center text-xs font-extrabold text-white"
                  style={{ backgroundColor: ACCENT_ORANGE }}
                >
                  Daftar Toko Gratis
                </Link>
              )}
            </div>
            <Link
              href="/tentang/kontak"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 pt-1"
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: ACCENT_ORANGE }}
              >
                <Phone className="w-3.5 h-3.5" />
              </span>
              <div className="text-xs font-extrabold text-slate-800">
                {hotline}
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
