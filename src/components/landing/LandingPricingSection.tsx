"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/lib/plans";
import ScrollReveal from "@/components/landing/ScrollReveal";

const ACCENT_ORANGE = "#F07418";

export default function LandingPricingSection({
  primaryColor = "#102850",
}: {
  primaryColor?: string;
}) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section
      id="paket-harga"
      data-dark-surface="true"
      className="py-16 sm:py-22 text-white relative overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${primaryColor} 0%, #0B1D3A 100%)`,
      }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10 relative z-10">
        <ScrollReveal className="text-center space-y-4">
          <span
            className="text-xs font-extrabold uppercase tracking-widest"
            style={{ color: ACCENT_ORANGE }}
          >
            Paket Transparan · Siap Scale Up
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Pilih Paket Sesuai Skala Bisnis Anda
          </h2>

          {/* Bulanan / Tahunan Toggle Pill */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white/12 border border-white/25 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                billing === "monthly"
                  ? "bg-white text-[#102850] shadow-sm"
                  : "text-white/90 hover:text-white"
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                billing === "yearly"
                  ? "bg-white text-[#102850] shadow-sm"
                  : "text-white/90 hover:text-white"
              }`}
            >
              <span>Tahunan</span>
              <span className="px-1.5 py-0.5 rounded bg-[#F07418] text-white text-[10px]">
                Gratis 2 Bln
              </span>
            </button>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {SUBSCRIPTION_PLANS.map((tier, idx) => {
            const displayPrice =
              billing === "yearly"
                ? tier.yearlyMonthlyEquivalent
                : tier.monthlyDisplay;

            return (
              <ScrollReveal key={tier.slug} delayMs={idx * 100}>
                <div
                  className={`h-full rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-7 transition-all duration-300 ${
                    tier.highlighted
                      ? "bg-white text-[#102850] shadow-[0_28px_60px_-15px_rgba(0,0,0,0.45)] lg:-translate-y-2 border-2 border-[#F07418]"
                      : "bg-white/6 text-white border border-white/25 hover:bg-white/10"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="space-y-1 border-b pb-5 border-current/15">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-extrabold tracking-tight">
                          {tier.name}
                        </h3>
                        {tier.highlighted && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-orange-50 text-[#F07418] border border-orange-200">
                            Rekomendasi
                          </span>
                        )}
                      </div>
                      <div className="pt-3 flex items-baseline gap-0.5">
                        <span className="text-lg font-bold">Rp</span>
                        <span className="text-4xl font-black tracking-tight">
                          {displayPrice}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            tier.highlighted ? "text-slate-500" : "text-white/80"
                          }`}
                        >
                          rb/Bulan
                        </span>
                      </div>
                      {billing === "yearly" && (
                        <p
                          className={`text-[11px] font-semibold ${
                            tier.highlighted ? "text-emerald-700" : "text-emerald-300"
                          }`}
                        >
                          Tagihan 1 tahun Rp{" "}
                          {tier.yearlyPromoPrice.toLocaleString("id-ID")} (Hemat 2
                          bulan)
                        </p>
                      )}
                    </div>

                    <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
                      {tier.features.map((feat) => (
                        <li
                          key={`${feat.boldPrefix ?? ""}${feat.text}`}
                          className={`flex items-start gap-2.5 ${
                            feat.included
                              ? tier.highlighted
                                ? "text-slate-700"
                                : "text-white/95"
                              : tier.highlighted
                              ? "text-slate-400"
                              : "text-white/45"
                          }`}
                        >
                          {feat.included ? (
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{
                                color: tier.highlighted
                                  ? ACCENT_ORANGE
                                  : "#FFB37A",
                              }}
                            />
                          ) : (
                            <X className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                          )}
                          <span>
                            {feat.boldPrefix && (
                              <strong className="font-extrabold">
                                {feat.boldPrefix}
                              </strong>
                            )}
                            {feat.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/register/checkout?plan=${tier.slug}&cycle=${billing}`}
                    className="w-full py-3.5 px-6 rounded-xl text-center text-xs sm:text-sm font-extrabold tracking-wider text-white shadow-lg hover:opacity-95 hover:-translate-y-0.5 transition-all"
                    style={{ backgroundColor: ACCENT_ORANGE }}
                  >
                    DAFTAR SEKARANG
                  </Link>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
