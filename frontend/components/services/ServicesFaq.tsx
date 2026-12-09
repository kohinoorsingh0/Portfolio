"use client";

import { useEffect, useState } from "react";
import { ServiceFaqData, FALLBACK_SERVICES } from "@/lib/api";
import { getRegion, Region } from "@/lib/region";

interface ServicesFaqProps {
  title: string;
  faqs: ServiceFaqData[];
  paymentIndia?: string;
  paymentInternational?: string;
}

export default function ServicesFaq({
  title,
  faqs,
  paymentIndia,
  paymentInternational,
}: ServicesFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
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

  const toggleIndex = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="relative overflow-hidden bg-cream dark:bg-navy py-16 sm:py-24 lg:py-28 transition-colors duration-300 border-t border-black/5 dark:border-white/5">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 sm:mb-14">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#C83C1A] dark:text-coral mb-3 block">
            04 / FAQ
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-ink dark:text-cream">
            {title}
          </h2>
        </div>

        {/* Accessible Accordion */}
        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `services-faq-panel-${idx}`;
            const buttonId = `services-faq-button-${idx}`;

            return (
              <div
                key={`${idx}-${faq.question}`}
                className="rounded-[20px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 overflow-hidden transition-colors"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleIndex(idx)}
                  className="w-full min-h-[56px] px-5 sm:px-7 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-royal dark:focus-visible:outline-lime"
                >
                  <span className="font-bold text-base sm:text-lg text-ink dark:text-cream leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-full border border-black/15 dark:border-white/15 flex items-center justify-center shrink-0 font-mono text-base font-bold transition-colors ${
                      isOpen
                        ? "bg-lime text-ink border-lime"
                        : "bg-white dark:bg-[#0B0F24] text-ink dark:text-cream"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 sm:px-7 pb-5 sm:pb-6 pt-0 text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed border-t border-black/5 dark:border-white/5"
                  >
                    {/* Payment answer is region-aware — India sees UPI, others see PayPal. */}
                    <p className="pt-4">
                      {faq.question === "How do I pay?"
                        ? region === "in"
                          ? paymentIndia || FALLBACK_SERVICES.paymentIndia
                          : paymentInternational ||
                            FALLBACK_SERVICES.paymentInternational
                        : faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
