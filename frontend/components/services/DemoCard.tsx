import Image from "next/image";
import { SUB_CATEGORIES } from "@/lib/demoCategories";
import { optimizedImageUrl } from "@/lib/images";

export interface DemoCardProps {
  title: string;
  category: string;
  categoryLabel?: string;
  description?: string;
  liveUrl: string;
  featured?: boolean;
  imageUrl?: string;
  priority?: boolean;
}

export default function DemoCard({
  title,
  category,
  categoryLabel,
  description,
  liveUrl,
  featured,
  imageUrl,
  priority = false,
}: DemoCardProps) {
  const displayCategoryLabel =
    categoryLabel ||
    SUB_CATEGORIES.find((c) => c.slug === category)?.name ||
    category;

  const trimmedImage = typeof imageUrl === "string" ? imageUrl.trim() : "";
  const imageSrc = trimmedImage ? optimizedImageUrl(trimmedImage) : "";

  return (
    <article className="group rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/10 dark:border-white/15 overflow-hidden flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.22)] hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(0,0,0,0.35)] hover:border-lime/70 transition-all duration-300">
      <div className="w-full aspect-[16/10] overflow-hidden border-b border-black/10 dark:border-white/10 shrink-0">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={`${title} website preview`}
            width={800}
            height={500}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            unoptimized={!imageSrc.includes("res.cloudinary.com")}
          />
        ) : (
          <div className="w-full h-full bg-[#0F1530] dark:bg-[#0B0F24] flex items-center justify-center px-6">
            <span className="text-3xl sm:text-4xl font-black tracking-[-0.04em] text-cream/90 text-center select-none">
              {displayCategoryLabel}
            </span>
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between">
        <div>
          {/* Category Pill & Featured Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lavender dark:bg-royal/20 text-royal dark:text-[#7888FF] border border-black/10 dark:border-white/10">
              {displayCategoryLabel}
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
      </div>
    </article>
  );
}
