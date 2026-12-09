import { ServiceDemoData } from "@/lib/api";

interface DemosSectionProps {
  demos: ServiceDemoData[];
}

export default function DemosSection({ demos }: DemosSectionProps) {
  const visibleDemos = (Array.isArray(demos) ? demos : [])
    .filter((d) => d && d.visible !== false)
    .sort((a, b) => {
      const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featDiff !== 0) return featDiff;
      return (a.order ?? 0) - (b.order ?? 0);
    });

  /* Demos are added later from Admin (/admin/services/demos) — the section stays hidden until the first demo exists. Do NOT seed demos. */
  if (visibleDemos.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#0F1530] text-[#FAF8F4] py-16 sm:py-24 lg:py-28 border-0 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-10 sm:mb-14">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-lime mb-3 block">
            SHOWCASE / DEMOS
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-white mb-4">
            Live demos
          </h2>
          <p className="text-[#AAA7B7] text-base sm:text-lg leading-relaxed">
            Real websites, built for real businesses — pick one you like and
            I&apos;ll customise it with your details.
          </p>
        </div>

        {/* Demos Grid: 1 col mobile, 2 tablet, 3 desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {visibleDemos.map((demo, idx) => (
            <article
              key={demo._id || `${demo.liveUrl}-${idx}`}
              className="group rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/10 dark:border-white/15 p-6 sm:p-8 flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.22)] hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(0,0,0,0.35)] hover:border-lime/70 transition-all duration-300"
            >
              <div>
                {/* Category Pill & Featured Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lavender dark:bg-royal/20 text-royal dark:text-[#7888FF] border border-black/10 dark:border-white/10">
                    {demo.category}
                  </span>
                  {demo.featured && (
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime text-ink border border-ink/15">
                      Featured
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-2xl font-black tracking-tight text-ink dark:text-cream mb-3 break-words">
                  {demo.title}
                </h3>

                {/* Description */}
                {demo.description && (
                  <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed mb-6 break-words">
                    {demo.description}
                  </p>
                )}
              </div>

              {/* View Live Demo Link */}
              <div className="pt-4 mt-auto border-t border-black/10 dark:border-white/10">
                <a
                  href={demo.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] font-bold text-sm sm:text-base text-royal dark:text-lime hover:gap-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-royal rounded-sm"
                >
                  <span>View live demo</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
