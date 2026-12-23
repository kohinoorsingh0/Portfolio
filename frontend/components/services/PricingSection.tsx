"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ServiceSettingsData, FALLBACK_SERVICES } from "@/lib/api";
import { PACKAGES } from "@/lib/demoCategories";
import { getRegion, Region } from "@/lib/region";

interface PricingSectionProps {
  settings: ServiceSettingsData;
}

export default function PricingSection({ settings }: PricingSectionProps) {
  const [region, setRegion] = useState<Region>("intl");

  useEffect(() => {
    let active = true;
    getRegion().then((detected) => {
      if (active) {
        setRegion(detected);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // The other region's prices exist in the page data (unavoidable with client-side detection) but are never displayed.
  const tiers = (
    Array.isArray(settings.pricingTiers) && settings.pricingTiers.length > 0
      ? settings.pricingTiers
      : FALLBACK_SERVICES.pricingTiers
  )
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const intlExtras =
    Array.isArray(settings.intlExtras) && settings.intlExtras.length > 0
      ? settings.intlExtras
      : FALLBACK_SERVICES.intlExtras;

  const paymentLine =
    region === "in"
      ? settings.paymentIndia || FALLBACK_SERVICES.paymentIndia
      : settings.paymentInternational || FALLBACK_SERVICES.paymentInternational;

  const pricingNote = settings.pricingNote || FALLBACK_SERVICES.pricingNote;

  return (
    <section className="relative overflow-hidden bg-lavender dark:bg-[#181C38] py-16 sm:py-24 lg:py-28 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-10 sm:mb-14">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#C83C1A] dark:text-coral mb-3 block">
            03 / PRICING
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-ink dark:text-cream">
            {settings.pricingTitle || "Pricing"}
          </h2>
        </div>

        {/* 3 Pricing Tier Cards: 1 col mobile, 2 tablet, 3 desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {tiers.map((tier, idx) => {
            const tierSlug =
              tier.slug ||
              PACKAGES.find(
                (p) => p.name.toLowerCase() === tier.name.toLowerCase()
              )?.slug ||
              PACKAGES[idx]?.slug ||
              "single-page";

            const displayPrice =
              region === "in"
                ? `₹${tier.priceInr.toLocaleString("en-IN")}`
                : `$${tier.priceUsd.toLocaleString("en-US")}`;

            const cardFeatures =
              region === "intl"
                ? [...(tier.features || []), ...intlExtras]
                : tier.features || [];

            const whatsappHref = `https://wa.me/919350666578?text=${encodeURIComponent(
              `Hi Kohinoor, I want to start with the ${tier.name} website plan.`
            )}`;

            return (
              <article
                key={`${tierSlug}-${idx}`}
                className="group rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/15 dark:border-white/15 shadow-[0_10px_28px_rgba(20,18,31,0.05)] dark:shadow-none hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(20,18,31,0.12)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.4)]"
              >
                <div>
                  {/* Header + Popular Badge */}
                  <div className="flex items-center justify-between gap-2 min-h-[28px] mb-3">
                    <h3 className="text-xl font-black tracking-tight text-ink dark:text-cream break-words">
                      {tier.name}
                    </h3>
                    {tier.popular && (
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-lime text-ink border border-ink/15 shrink-0 select-none">
                        Most popular
                      </span>
                    )}
                  </div>

                  {/* Tagline */}
                  {tier.tagline && (
                    <p className="text-sm text-muted dark:text-[#A8A8B8] leading-relaxed mb-5 min-h-[44px]">
                      {tier.tagline}
                    </p>
                  )}

                  {/* Regional Price */}
                  <div className="pb-5 mb-5 border-b border-black/10 dark:border-white/10">
                    <div className="text-3xl sm:text-4xl font-black tracking-[-0.04em] text-ink dark:text-cream tabular-nums">
                      {displayPrice}
                    </div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-royal dark:text-[#7888FF] mt-1 block">
                      50% advance
                    </span>
                  </div>

                  {/* Features Checklist */}
                  <ul className="space-y-2.5 mb-7">
                    {cardFeatures.map((feat, fIdx) => (
                      <li
                        key={`${fIdx}-${feat}`}
                        className="flex items-start gap-2.5 text-sm font-medium text-ink dark:text-cream leading-snug"
                      >
                        <span
                          className="w-5 h-5 rounded-full bg-lime text-ink flex items-center justify-center shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="3"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </span>
                        <span className="break-words">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Actions: Start on WhatsApp (prefilled plan) + View demos */}
                <div className="pt-4 mt-auto border-t border-black/10 dark:border-white/10 flex flex-col gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center min-h-[44px] gap-2 px-5 py-2.5 rounded-full bg-coral hover:bg-coral-hover text-white font-bold text-sm transition-all duration-200 shadow-xs hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime"
                  >
                    <span>Start on WhatsApp</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <Link
                    href={`/services/demos/${tierSlug}`}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] font-bold text-sm text-royal dark:text-lime hover:gap-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime rounded-full"
                  >
                    <span>View demos</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Regional Payment Line, Note & Section-Level DM CTA */}
        <div className="mt-8 sm:mt-10 rounded-2xl bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            {paymentLine && (
              <p className="text-sm sm:text-base font-bold text-ink dark:text-cream">
                {paymentLine}
              </p>
            )}
            {pricingNote && (
              <p className="text-xs sm:text-sm font-mono text-muted dark:text-[#A8A8B8] leading-relaxed">
                {pricingNote}
              </p>
            )}
          </div>

          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] gap-2 px-6 py-3 rounded-full bg-coral hover:bg-coral-hover text-white font-bold text-sm transition-all duration-200 shadow-sm hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          >
            <span>DM on Instagram</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
