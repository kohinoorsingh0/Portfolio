import { ServiceSettingsData, FALLBACK_SERVICES } from "@/lib/api";
import HeroPriceBadge from "@/components/services/HeroPriceBadge";

interface ServicesHeroProps {
  settings: ServiceSettingsData;
}

function renderHighlightedTitle(title: string, highlightWord: string) {
  const hl = highlightWord.trim();
  if (!hl) return title;

  const idx = title.toLowerCase().indexOf(hl.toLowerCase());
  if (idx === -1) return title;

  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + hl.length);
  const after = title.slice(idx + hl.length);

  return (
    <>
      {before}
      <span className="relative inline-block z-10 my-0.5">
        <span className="relative z-10 text-ink px-1.5 sm:px-2">{match}</span>
        <span
          className="absolute inset-0 bg-lime -rotate-1 rounded-md -z-0"
          aria-hidden="true"
        />
      </span>
      {after}
    </>
  );
}

export default function ServicesHero({ settings }: ServicesHeroProps) {
  const sortedTiers = (
    Array.isArray(settings.pricingTiers) && settings.pricingTiers.length > 0
      ? settings.pricingTiers
      : FALLBACK_SERVICES.pricingTiers
  )
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const startingTier = sortedTiers[0] || FALLBACK_SERVICES.pricingTiers[0];

  return (
    <section className="relative overflow-hidden bg-cream dark:bg-navy pt-8 sm:pt-14 pb-16 sm:pb-24 border-b border-black/5 dark:border-white/5 transition-colors duration-300">
      {/* Soft Radial Orb Background Decoration */}
      <div
        className="absolute top-12 -right-24 w-80 sm:w-[500px] h-80 sm:h-[500px] rounded-full bg-gradient-to-br from-white/70 via-[#D9D2FF]/40 to-transparent dark:from-royal/10 dark:via-royal/5 dark:to-transparent blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Eyebrow kicker with circular lime badge */}
        <div className="flex items-center gap-3.5 mb-6 sm:mb-8">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C8F542] text-[#2B3FE0] font-mono text-xs sm:text-sm font-bold flex items-center justify-center select-none shadow-xs">
            05
          </span>
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-muted dark:text-[#A8A8B8]">
            / {settings.heroEyebrow || "SERVICES"}
          </span>
        </div>

        {/* Single H1 Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[84px] xl:text-[96px] font-black tracking-[-0.05em] leading-[0.94] text-ink dark:text-cream mb-6 sm:mb-8 max-w-4xl break-words">
          {renderHighlightedTitle(settings.heroTitle, settings.heroHighlightWord)}
        </h1>

        {/* Intro Subtitle */}
        {settings.heroSubtitle && (
          <p className="text-muted dark:text-[#A8A8B8] text-base sm:text-xl max-w-2xl leading-relaxed mb-7">
            {settings.heroSubtitle}
          </p>
        )}

        {/* Region-Aware Price Badge Pill */}
        <HeroPriceBadge
          priceInr={startingTier.priceInr}
          priceUsd={startingTier.priceUsd}
        />
      </div>
    </section>
  );
}
