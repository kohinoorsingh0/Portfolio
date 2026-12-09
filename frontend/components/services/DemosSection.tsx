import { ServiceDemoData } from "@/lib/api";
import DemoCard from "@/components/services/DemoCard";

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
            <DemoCard
              key={demo._id || `${demo.liveUrl}-${idx}`}
              title={demo.title}
              category={demo.category}
              description={demo.description}
              liveUrl={demo.liveUrl}
              featured={demo.featured}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
