"use client";

import { useEffect, useState } from "react";

export default function PwaRegister() {
  const [showSplash, setShowSplash] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (!isStandalone) return;

    try {
      if (sessionStorage.getItem("hk_pwa_splash_shown") === "1") return;
      sessionStorage.setItem("hk_pwa_splash_shown", "1");
    } catch {
      // ignore storage restrictions
    }

    const showTimer = setTimeout(() => setShowSplash(true), 0);
    const fadeTimer = setTimeout(() => setFading(true), 1050);
    const hideTimer = setTimeout(() => setShowSplash(false), 1450);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!showSplash) return null;

  return (
    <div
      className={`fixed inset-0 z-[120] bg-white flex items-center justify-center transition-opacity duration-400 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <img
        src="/pwa-splash.jpg"
        alt="HilsaKarya.id — Karya & Solusi"
        className="w-full h-full max-w-md object-contain select-none"
      />
    </div>
  );
}
