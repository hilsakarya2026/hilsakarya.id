"use client";

import React, { useEffect, useState } from "react";

const ACCENT_ORANGE = "#F07418";

export function BirdLoadingView({
  primaryColor = "#102850",
  accentColor = ACCENT_ORANGE,
  waveRising = false,
  hideBird = false,
}: {
  primaryColor?: string;
  accentColor?: string;
  waveRising?: boolean;
  hideBird?: boolean;
}) {
  return (
    <div className="w-full h-screen min-h-screen bg-[#F6F8FC] flex flex-col items-center justify-center overflow-hidden relative">
      {/* Centered Bird + Loading Text */}
      {!hideBird && (
        <div
          className="relative z-10 flex flex-col items-center transition-all duration-200"
          style={{
            opacity: waveRising ? 0 : 1,
            transform: waveRising
              ? "scale(0.9) translateY(-16px)"
              : "scale(1) translateY(-28px)",
          }}
        >
          <img
            src="/logo-mark.png"
            alt="Loading hilsakarya.id"
            className="w-28 h-28 sm:w-32 sm:h-32 object-contain animate-bird-float drop-shadow-md"
          />
          <span
            className="mt-4 text-sm font-extrabold tracking-widest uppercase animate-pulse"
            style={{ color: primaryColor }}
          >
            Loading...
          </span>
        </div>
      )}

      {/* Full-Height Dramatic Wave Curtain */}
      <div
        className="absolute inset-x-0 bottom-0 h-[125vh] pointer-events-none z-20"
        style={{
          transform: waveRising
            ? "translateY(0%)"
            : "translateY(calc(100% - 175px))",
          transition: "transform 520ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* Back Translucent Accent Wave (Deep Dramatic Curve) */}
        <div className="absolute inset-x-0 top-0 h-44 w-[200%] animate-wave-reverse opacity-40">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,55 C150,115 450,-5 600,55 C750,115 1050,-5 1200,55 L1200,120 L0,120 Z"
              fill={accentColor}
            />
          </svg>
        </div>

        {/* Front Primary Navy Wave (Deep Dramatic Curve) */}
        <div className="absolute inset-x-0 top-6 h-44 w-[200%] animate-wave-slow">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,55 C150,-5 450,115 600,55 C750,-5 1050,115 1200,55 L1200,120 L0,120 Z"
              fill={primaryColor}
            />
          </svg>
        </div>

        {/* Solid Navy Fill Below Wave Crest */}
        <div
          className="absolute inset-x-0 top-[188px] bottom-0"
          style={{ backgroundColor: primaryColor }}
        />
      </div>
    </div>
  );
}

interface InitialSplashLoaderProps {
  platformName: string;
  primaryColor: string;
  officialStatementTitle: string;
  officialStatementBody: string;
  hotline: string;
}

export function InitialSplashLoader({
  platformName,
  primaryColor,
  officialStatementTitle,
  officialStatementBody,
  hotline,
}: InitialSplashLoaderProps) {
  const [stage, setStage] = useState<
    "loading" | "rising" | "slidingUp" | "done"
  >("loading");
  const [statementOpen, setStatementOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("hk_statement_accepted") === "1") {
        // Defer state update slightly so React 19 lint stays clean & skip re-blocking
        const tSkip = setTimeout(() => setStage("done"), 0);
        return () => clearTimeout(tSkip);
      }
    } catch {
      // ignore sessionStorage access errors
    }

    const tRise = setTimeout(() => setStage("rising"), 380);
    const tSlide = setTimeout(() => setStage("slidingUp"), 780);
    const tDone = setTimeout(() => {
      setStage("done");
      setStatementOpen(true);
    }, 1220);

    return () => {
      clearTimeout(tRise);
      clearTimeout(tSlide);
      clearTimeout(tDone);
    };
  }, []);

  function acceptStatement() {
    try {
      sessionStorage.setItem("hk_statement_accepted", "1");
    } catch {
      // ignore
    }
    setStatementOpen(false);
  }

  return (
    <>
      {stage !== "done" && (
        <div
          className="fixed inset-0 z-[100]"
          style={{
            transform:
              stage === "slidingUp" ? "translateY(-100%)" : "translateY(0%)",
            transition: "transform 550ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <BirdLoadingView
            primaryColor={primaryColor}
            accentColor={ACCENT_ORANGE}
            waveRising={stage === "rising" || stage === "slidingUp"}
            hideBird={stage === "slidingUp"}
          />
        </div>
      )}

      {/* Official Statement Modal — Unified Seamless White Top Arch */}
      {statementOpen && (
        <div className="fixed inset-0 z-[90] bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white w-full max-w-lg rounded-[2rem] shadow-2xl pt-12 pb-7 px-6 sm:px-9 text-center mt-8">
            {/* Seamless Unified White Arch (No bottom border/shadow seam) */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-36 h-14 bg-white rounded-t-full flex flex-col items-center justify-end pb-1">
              <img
                src="/logo-mark.png"
                alt={platformName}
                className="w-11 h-11 object-contain"
              />
            </div>

            <div
              className="text-[11px] font-extrabold tracking-[0.12em] lowercase -mt-5 mb-1"
              style={{ color: primaryColor }}
            >
              {platformName}
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Official Statement
            </h2>

            <div className="mt-4 max-h-[46vh] overflow-y-auto pr-2.5 text-left text-xs sm:text-[13px] text-slate-700 leading-relaxed space-y-3">
              <p className="font-bold text-slate-900">
                {officialStatementTitle}
              </p>
              <p>{officialStatementBody}</p>
              <p className="font-semibold text-slate-800">
                Sehubungan dengan hal tersebut, kami menyampaikan pernyataan resmi sebagai berikut:
              </p>
              <ol className="list-decimal pl-4 space-y-2">
                <li>
                  Perusahaan kami secara resmi hanya mengoperasikan ekosistem digital dengan merek{" "}
                  <span className="font-bold text-slate-900">&ldquo;{platformName}&rdquo;</span>{" "}
                  (layanan Storefront Toko Online, Katalog Digital, dan Kasir Lapangan POS). Segala bentuk merek tiruan, situs palsu, maupun pihak lain yang menambahkan awalan/akhiran menyerupai{" "}
                  <span className="font-bold text-slate-900">{platformName}</span> atau mengklaim bekerja sama tanpa izin tertulis tidak memiliki hubungan apa pun dengan kami.
                </li>
                <li>
                  Saluran resmi kami hanya melalui situs{" "}
                  <span className="font-bold text-slate-900">hilsakarya.web.id</span> /{" "}
                  <span className="font-bold text-slate-900">hilsakarya.id</span> serta hotline layanan resmi{" "}
                  <span className="font-bold text-slate-900">{hotline}</span>. Kami tidak pernah menunjuk pihak ketiga mana pun untuk memungut biaya pendaftaran toko, meminta kode OTP, kata sandi, maupun transfer dana ke rekening pribadi.
                </li>
                <li>
                  Kami mengimbau seluruh mitra merchant dan pelanggan agar senantiasa waspada, memverifikasi setiap informasi hanya melalui kanal resmi kami, dan berhati-hati terhadap segala bentuk penipuan.{" "}
                  <span className="font-bold text-slate-900">hilsakarya.id group</span> berhak penuh mengambil tindakan hukum terhadap pihak-pihak yang menyalahgunakan nama maupun identitas merek kami.
                </li>
              </ol>

              <p>Demikian pernyataan resmi ini kami sampaikan untuk menjadi perhatian bersama.</p>

              {/* Right-aligned Official Signature Block (TTD HilsaKarya Group) */}
              <div className="pt-4 mt-3 border-t border-slate-100 text-right space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  TTD,
                </p>
                <p
                  className="text-sm font-extrabold tracking-tight"
                  style={{ color: primaryColor }}
                >
                  hilsakarya.id group
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Indonesia · 2026
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={acceptStatement}
                className="px-14 py-3 rounded-full text-sm font-extrabold text-white shadow-lg hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
                style={{ backgroundColor: ACCENT_ORANGE }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
