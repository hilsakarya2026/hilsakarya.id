"use client";

import { useEffect, useState } from "react";

export default function PwaRegister() {
  const [showSplash, setShowSplash] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const isLocalhost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

      if (isLocalhost) {
        // In local dev, unregister any stale SW and clear SW caches so
        // dev chunks never drift from Server HTML (preventing Hydration errors).
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => undefined);
        if ("caches" in window) {
          caches
            .keys()
            .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
            .catch(() => undefined);
        }
      } else {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      }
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
    const fadeTimer = setTimeout(() => setFading(true), 950);
    const hideTimer = setTimeout(() => setShowSplash(false), 1350);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!showSplash) return null;

  return (
    <div
      className={`fixed inset-0 z-[120] bg-white flex flex-col items-center justify-center gap-4 transition-opacity duration-400 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <img
        src="/pwa-icon.png"
        alt="hilsakarya.id"
        className="w-36 h-36 sm:w-44 sm:h-44 object-contain select-none"
      />
      <div className="text-center">
        <div className="text-xl font-extrabold tracking-tight text-[#102850]">
          hilsakarya.id
        </div>
        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F07418] mt-0.5">
          Karya &amp; Solusi
        </div>
      </div>
    </div>
  );
}
