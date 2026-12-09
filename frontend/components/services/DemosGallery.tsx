import { ServiceDemoData } from "@/lib/api";
import DemoCard from "@/components/services/DemoCard";

interface DemosGalleryProps {
  demos: ServiceDemoData[];
}

export default function DemosGallery({ demos }: DemosGalleryProps) {
  const galleryDemos = (Array.isArray(demos) ? demos : [])
    .filter(
      (d) =>
        d &&
        d.visible !== false &&
        d.showInGallery !== false &&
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

  {/* Gallery shows only visible demos with a screenshot where showInGallery !== false. Demos saved before showInGallery existed default to showing; setting it to false keeps a demo only on its sub-category page. The gallery stays hidden when empty. Do NOT seed demos or images. */}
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
          {galleryDemos.map((demo, idx) => (
            <DemoCard
              key={demo._id || `${demo.title}-${idx}`}
              title={demo.title}
              category={demo.category}
              description={demo.description}
              liveUrl={demo.liveUrl}
              featured={demo.featured}
              imageUrl={demo.imageUrl}
              priority={idx === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
