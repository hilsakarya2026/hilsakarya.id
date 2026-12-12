"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Phone, X } from "lucide-react";

interface SubLink {
  label: string;
  href: string;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  subLinks?: SubLink[];
}

interface LandingNavbarProps {
  platformName: string;
  primaryColor: string;
  hotline: string;
  userRole: string | null;
}

const ACCENT_ORANGE = "#F07418";

export default function LandingNavbar({
  platformName,
  primaryColor,
  hotline,
  userRole,
}: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>("about");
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
      id: "about",
      label: "Tentang kami",
      href: "#tentang-kami",
      subLinks: [
        { label: "Kisah Kami", href: "#tentang-kami" },
        { label: "Sejarah & Visi", href: "#sejarah" },
        { label: "Slogan", href: "#beranda" },
        { label: "Logo Kami", href: "#brand-profile" },
        { label: "Budaya", href: "#culture" },
        { label: "Keunggulan", href: "#keunggulan" },
      ],
    },
    {
      id: "join",
      label: "Miliki Toko",
      href: joinHref,
      subLinks: [
        { label: "Proses Bergabung", href: "#tentang-kami" },
        { label: "Infrastruktur Digital", href: "#ekosistem" },
        { label: "Buka Toko Gratis", href: joinHref },
        { label: "FAQ & Anti-Penipuan", href: "#kontak" },
        { label: "Dukungan", href: "#kontak" },
        { label: "Sertifikasi Toko", href: "#eksplor-toko" },
      ],
    },
    {
      id: "products",
      label: "Produk Kami",
      href: "#produk-pilihan",
      subLinks: [
        { label: "Etalase Pilihan", href: "#eksplor-toko" },
        { label: "Produk Terlaris", href: "#produk-pilihan" },
      ],
    },
    {
      id: "stores",
      label: "Toko",
      href: "/toko",
    },
    {
      id: "contact",
      label: "CSR & Kontak",
      href: "#kontak",
    },
  ];

  const currentNav = navItems.find((item) => item.id === hoveredId);
  const activeSubLinks = currentNav?.subLinks ?? null;

  return (
    <div
      className="sticky top-0 z-50"
      onMouseLeave={() => setHoveredId(null)}
    >
      {/* Main Corporate Navbar — seamless white at top, frosted translucent when scrolled */}
      <header
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-white/65 backdrop-blur-md"
            : "bg-white"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[70px] gap-4">
            {/* Left Brand Logo Lockup (Transparent PNG) */}
            <Link
              href="#beranda"
              className="flex items-center gap-2.5 shrink-0 group"
            >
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

            {/* Center 5-Item Navigation */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-10">
              {navItems.map((item) => {
                const isActive =
                  hoveredId === item.id || (!hoveredId && activeId === item.id);

                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setHoveredId(item.id)}
                    className="relative py-6"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setActiveId(item.id)}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold transition-colors whitespace-nowrap"
                      style={{
                        color: isActive ? ACCENT_ORANGE : "#334155",
                      }}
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
                  </div>
                );
              })}
            </nav>

            {/* Right Auth Actions + Hotline */}
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <Link
                href={userRole ? joinHref : "/login"}
                className="px-4 py-2 rounded-full text-xs font-extrabold border border-slate-200 text-[#102850] hover:bg-slate-50 transition-colors"
              >
                {userRole ? "Dashboard" : "Masuk"}
              </Link>
              {!userRole && (
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-full text-xs font-extrabold text-white shadow-xs hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: ACCENT_ORANGE }}
                >
                  Daftar Toko Gratis
                </Link>
              )}
              <a
                href="#kontak"
                className="flex items-center gap-2 pl-2 border-l border-slate-200 group"
                title={`Hotline Resmi ${hotline}`}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Phone className="w-3.5 h-3.5 fill-current" />
                </span>
                <div className="leading-tight hidden xl:block">
                  <div className="text-[10px] font-medium text-slate-500">
                    Hotline {platformName}
                  </div>
                  <div
                    className="text-xs font-extrabold tracking-tight"
                    style={{ color: primaryColor }}
                  >
                    {hotline}
                  </div>
                </div>
              </a>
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

      {/* Full-Width Hover Sub-Navbar Strip */}
      <div
        className={`hidden lg:block w-full overflow-hidden transition-all duration-300 ease-out ${
          activeSubLinks ? "max-h-14 opacity-100 shadow-md" : "max-h-0 opacity-0"
        }`}
        style={{ backgroundColor: primaryColor }}
      >
        {activeSubLinks && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-12 flex items-center justify-center gap-8 xl:gap-11">
              {activeSubLinks.map((sub) => (
                <Link
                  key={sub.label}
                  href={sub.href}
                  onClick={() => setHoveredId(null)}
                  className="text-xs font-medium text-white/90 hover:text-[#F07418] transition-colors whitespace-nowrap"
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-4 space-y-2 shadow-xl max-h-[80vh] overflow-y-auto">
          {navItems.map((item) => {
            const hasSub = Boolean(item.subLinks?.length);
            const isExpanded = expandedMobileId === item.id;

            return (
              <div key={item.id} className="border-b border-slate-100 pb-2">
                <div className="flex items-center justify-between">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-2 text-sm font-bold text-slate-800 flex-1"
                  >
                    {item.label}
                  </Link>
                  {hasSub && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileId(isExpanded ? null : item.id)
                      }
                      className="p-1.5 text-slate-500"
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
                    {item.subLinks!.map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        {sub.label}
                      </Link>
                    ))}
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
            <div className="flex items-center gap-2.5 pt-1">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
              style={{ backgroundColor: ACCENT_ORANGE }}
            >
              <Phone className="w-3.5 h-3.5" />
            </span>
            <div className="text-xs font-extrabold text-slate-800">
              {hotline}
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
