interface ServicesPricingProps {
  title: string;
  total: string;
  advance: string;
  onDelivery: string;
  includes: string[];
  domainNote: string;
  launchNote: string;
}

export default function ServicesPricing({
  title,
  total,
  advance,
  onDelivery,
  includes,
  domainNote,
  launchNote,
}: ServicesPricingProps) {
  return (
    <section className="relative overflow-hidden bg-lavender dark:bg-[#181C38] py-16 sm:py-24 lg:py-28 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16 items-start">
          {/* Left Lead */}
          <div>
            <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#C83C1A] dark:text-coral mb-3 block">
              03 / PRICING
            </span>
            <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-ink dark:text-cream mb-5">
              {title}
            </h2>
            {launchNote && (
              <p className="text-muted dark:text-[#A8A8B8] text-base sm:text-lg leading-relaxed max-w-md">
                {launchNote}
              </p>
            )}
          </div>

          {/* Right Single Price Card */}
          <article className="rounded-[24px] sm:rounded-[28px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/15 dark:border-white/15 p-7 sm:p-10 shadow-[10px_12px_0_#14121F] dark:shadow-[10px_12px_0_#070A18]">
            {/* Big Price Total */}
            <div className="pb-6 border-b border-black/10 dark:border-white/10 mb-6">
              <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lime text-ink mb-4">
                SIMPLE SPLIT PAYMENT
              </span>
              <div className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-[-0.04em] text-ink dark:text-cream">
                {total}
              </div>
            </div>

            {/* Advance & On Delivery Lines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-7">
              <div className="p-4 rounded-2xl bg-lavender/70 dark:bg-[#1D254D] border border-black/10 dark:border-white/10">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] mb-1">
                  STEP 1 · ADVANCE
                </span>
                <p className="font-bold text-sm sm:text-base text-ink dark:text-cream">
                  {advance}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-lime/25 dark:bg-lime/10 border border-lime/50 dark:border-lime/30">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-ink dark:text-lime mb-1">
                  STEP 2 · ON DELIVERY
                </span>
                <p className="font-bold text-sm sm:text-base text-ink dark:text-cream">
                  {onDelivery}
                </p>
              </div>
            </div>

            {/* Pricing Includes Checklist */}
            {includes.length > 0 && (
              <ul className="space-y-3 mb-7">
                {includes.map((inc, idx) => (
                  <li
                    key={`${idx}-${inc}`}
                    className="flex items-center gap-3 text-sm sm:text-base font-semibold text-ink dark:text-cream"
                  >
                    <span
                      className="w-6 h-6 rounded-full bg-lime text-ink flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <svg
                        className="w-3.5 h-3.5"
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
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Domain Note */}
            {domainNote && (
              <p className="text-xs sm:text-sm font-mono text-muted dark:text-[#A8A8B8] pt-5 border-t border-black/10 dark:border-white/10 leading-relaxed">
                {domainNote}
              </p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
