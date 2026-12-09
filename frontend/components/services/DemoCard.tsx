import { SUB_CATEGORIES } from "@/lib/demoCategories";

export interface DemoCardProps {
  title: string;
  category: string;
  description?: string;
  liveUrl: string;
  featured?: boolean;
}

export default function DemoCard({
  title,
  category,
  description,
  liveUrl,
  featured,
}: DemoCardProps) {
  const categoryLabel =
    SUB_CATEGORIES.find((c) => c.slug === category)?.name || category;

  return (
    <article className="group rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/10 dark:border-white/15 p-6 sm:p-8 flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.22)] hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(0,0,0,0.35)] hover:border-lime/70 transition-all duration-300">
      <div>
        {/* Category Pill & Featured Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lavender dark:bg-royal/20 text-royal dark:text-[#7888FF] border border-black/10 dark:border-white/10">
            {categoryLabel}
          </span>
          {featured && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime text-ink border border-ink/15">
              Featured
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-2xl font-black tracking-tight text-ink dark:text-cream mb-3 break-words">
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed mb-6 break-words">
            {description}
          </p>
        )}
      </div>

      {/* View Live Demo Link */}
      <div className="pt-4 mt-auto border-t border-black/10 dark:border-white/10">
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 min-h-[44px] font-bold text-sm sm:text-base text-royal dark:text-lime hover:gap-3 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-royal rounded-sm"
        >
          <span>View live demo</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
