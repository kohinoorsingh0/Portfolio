import Image from "next/image";
import { ServiceDemoData } from "@/lib/api";
import { SUB_CATEGORIES } from "@/lib/demoCategories";

interface DemosGalleryProps {
  demos: ServiceDemoData[];
}

export default function DemosGallery({ demos }: DemosGalleryProps) {
  const galleryDemos = (Array.isArray(demos) ? demos : [])
    .filter(
      (d) =>
        d &&
        d.visible !== false &&
        typeof d.imageUrl === "string" &&
        d.imageUrl.trim().length > 0
    )
    .slice()
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1;
      }
      return (a.order ?? 0) - (b.order ?? 0);
    });

  {/* Gallery shows only demos with a screenshot. Demos and screenshots are added later from Admin (/admin/services/demos) — the gallery stays hidden until the first screenshot exists. Do NOT seed demos or images. */}
  if (galleryDemos.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-12 sm:py-16 lg:py-20 bg-cream dark:bg-[#0B0F24] border-t border-black/5 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.06] text-ink dark:text-cream mb-3">
            Our work
          </h2>
          <p className="text-base sm:text-lg text-muted dark:text-[#A8A8B8] leading-relaxed">
            Real websites, built for real businesses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {galleryDemos.map((demo, idx) => {
            const imageSrc = (demo.imageUrl || "").trim();
            const categoryLabel =
              SUB_CATEGORIES.find((c) => c.slug === demo.category)?.name ||
              demo.category;

            return (
              <article
                key={demo._id || `${demo.title}-${idx}`}
                className="group rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className="w-full aspect-[16/10] bg-black/5 dark:bg-white/5 overflow-hidden border-b border-black/5 dark:border-white/10">
                  <Image
                    src={imageSrc}
                    alt={`${demo.title} website preview`}
                    width={800}
                    height={500}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    unoptimized={!imageSrc.includes("res.cloudinary.com")}
                  />
                </div>

                <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-5">
                  <div>
                    <span className="inline-block font-mono text-[11px] uppercase font-bold tracking-[0.14em] px-3 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50 mb-3.5">
                      {categoryLabel}
                    </span>

                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-ink dark:text-cream mb-2">
                      {demo.title}
                    </h3>

                    {demo.description && (
                      <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed">
                        {demo.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-black/5 dark:border-white/10">
                    <a
                      href={demo.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-[44px] font-bold text-sm sm:text-base text-royal dark:text-[#7888FF] hover:text-coral dark:hover:text-coral transition-colors"
                    >
                      View live demo <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
