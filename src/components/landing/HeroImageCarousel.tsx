"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Store } from "lucide-react";

interface HeroImageCarouselProps {
  primaryImageUrl: string | null;
  platformName: string;
  primaryColor: string;
  variant: "desktop" | "mobile";
}

const DEFAULT_CAROUSEL_IMAGES = ["/hero-hilsakarya.jpg", "/ecosystem-2.jpg"];

const DESKTOP_EDGE_MASK =
  "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 7%, rgba(0,0,0,0.48) 18%, rgba(0,0,0,0.9) 31%, #000000 42%)";

export default function HeroImageCarousel({
  primaryImageUrl,
  platformName,
  primaryColor,
  variant,
}: HeroImageCarouselProps) {
  const slides = useMemo(() => {
    const list: string[] = [];
    if (primaryImageUrl && primaryImageUrl.trim()) {
      list.push(primaryImageUrl.trim());
    }
    for (const src of DEFAULT_CAROUSEL_IMAGES) {
      if (!list.includes(src)) {
        list.push(src);
      }
    }
    return list;
  }, [primaryImageUrl]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (variant === "desktop") {
    return (
      <div className="hidden lg:block absolute inset-y-0 right-0 w-[60%] overflow-hidden select-none">
        {/* Alpha-masked image layer — mathematically impossible to produce a vertical seam */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            maskImage: DESKTOP_EDGE_MASK,
            WebkitMaskImage: DESKTOP_EDGE_MASK,
          }}
        >
          {slides.length > 0 ? (
            slides.map((src, idx) => {
              const isActive = idx === activeIndex;
              return (
                <img
                  key={src}
                  src={src}
                  alt={`${platformName} visual ${idx + 1}`}
                  aria-hidden={!isActive}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  style={{
                    opacity: isActive ? 1 : 0,
                    transition: "opacity 1500ms cubic-bezier(0.4, 0, 0.2, 1)",
                    willChange: "opacity",
                  }}
                />
              );
            })
          ) : (
            <div
              className="w-full h-full"
              style={{ backgroundColor: primaryColor }}
            />
          )}
        </div>

        {/* Minimal Slide Indicator Pills (Bottom-Right) */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 right-6 z-20 flex items-center gap-1.5 bg-black/25 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/20">
            {slides.map((_, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Tampilkan gambar ${idx + 1}`}
                  className="h-1.5 rounded-full transition-all duration-500 cursor-pointer"
                  style={{
                    width: isActive ? "22px" : "6px",
                    backgroundColor: isActive
                      ? "#FFFFFF"
                      : "rgba(255,255,255,0.45)",
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Mobile / Tablet Carousel
  return (
    <div className="lg:hidden">
      <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/25 h-60 sm:h-72">
        {slides.length > 0 ? (
          slides.map((src, idx) => {
            const isActive = idx === activeIndex;
            return (
              <img
                key={src}
                src={src}
                alt={`${platformName} visual ${idx + 1}`}
                aria-hidden={!isActive}
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  opacity: isActive ? 1 : 0,
                  transition: "opacity 1500ms cubic-bezier(0.4, 0, 0.2, 1)",
                  willChange: "opacity",
                }}
              />
            );
          })
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <Store className="w-16 h-16 opacity-90" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(240,116,24,0.24) 0%, rgba(240,116,24,0) 45%, rgba(16,40,80,0.35) 100%)",
          }}
        />

        {slides.length > 1 && (
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2 py-1 rounded-full border border-white/20">
            {slides.map((_, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Tampilkan gambar ${idx + 1}`}
                  className="h-1.5 rounded-full transition-all duration-500 cursor-pointer"
                  style={{
                    width: isActive ? "18px" : "6px",
                    backgroundColor: isActive
                      ? "#FFFFFF"
                      : "rgba(255,255,255,0.45)",
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
