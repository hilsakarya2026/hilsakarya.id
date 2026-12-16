"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: "up" | "left" | "right" | "scale" | "none";
  playOnMount?: boolean;
}

export default function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  direction = "up",
  playOnMount = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || playOnMount) {
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        if (prefersReduced) {
          setVisible(true);
          return;
        }
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [playOnMount]);

  const hiddenTransform =
    direction === "up"
      ? "translate3d(0, 38px, 0) scale(0.95)"
      : direction === "left"
      ? "translate3d(-36px, 0, 0) scale(0.96)"
      : direction === "right"
      ? "translate3d(36px, 0, 0) scale(0.96)"
      : direction === "scale"
      ? "scale(0.92) translate3d(0, 20px, 0)"
      : "scale(0.97)";

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? "blur(0px)" : "blur(8px)",
        transform: visible ? "translate3d(0, 0, 0) scale(1)" : hiddenTransform,
        transitionProperty: "opacity, transform, filter",
        transitionDuration: "950ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transitionDelay: `${delayMs}ms`,
        willChange: visible ? "auto" : "opacity, transform, filter",
      }}
    >
      {children}
    </div>
  );
}
