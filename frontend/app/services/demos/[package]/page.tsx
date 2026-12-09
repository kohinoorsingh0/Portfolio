import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { constructMetadata, siteUrl } from "@/lib/seo";
import { PACKAGES } from "@/lib/demoCategories";
import { getServiceDemos, getSubCategories } from "@/lib/api";
import { optimizedImageUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ package: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { package: pkgSlug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === pkgSlug);

  if (!pkg) {
    return {
      title: "Demos Not Found",
    };
  }

  return constructMetadata({
    title: `${pkg.name} Website Demos`,
    description: `Browse ${pkg.name.toLowerCase()} website demos by business type — salons, cafes, clinics, gyms, coaching and furniture — pick one and I'll customise it with your details.`,
    canonicalUrl: `${siteUrl}/services/demos/${pkg.slug}`,
    image: "/images/og-image.png",
  });
}

export default async function PackageDemosPage({ params }: PageProps) {
  const { package: pkgSlug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === pkgSlug);

  if (!pkg) {
    notFound();
  }

  const [demos, subCategories] = await Promise.all([
    getServiceDemos(),
    getSubCategories(),
  ]);
  const demosWithImages = demos
    .filter(
      (d) =>
        d &&
        d.visible !== false &&
        typeof d.imageUrl === "string" &&
        d.imageUrl.trim().length > 0
    )
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <>
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-cream dark:bg-navy pt-8 sm:pt-14 pb-16 sm:pb-24 border-b border-black/5 dark:border-white/5 transition-colors duration-300">
        <div
          className="absolute top-12 -right-24 w-80 sm:w-[500px] h-80 sm:h-[500px] rounded-full bg-gradient-to-br from-white/70 via-[#EDE9FE]/40 to-transparent dark:from-royal/10 dark:via-royal/5 dark:to-transparent blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] border-b-2 border-royal dark:border-[#7888FF] pb-0.5 hover:opacity-80 transition-opacity mb-8"
          >
            ← All services
          </Link>

          <div className="flex items-center gap-3.5 mb-5 sm:mb-7">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C8F542] text-[#2B3FE0] font-mono text-xs sm:text-sm font-bold flex items-center justify-center select-none shadow-xs">
              05
            </span>
            <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-muted dark:text-[#A8A8B8]">
              / {pkg.name.toUpperCase()} DEMOS
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[84px] font-black tracking-[-0.05em] leading-[0.94] text-ink dark:text-cream mb-6 max-w-4xl break-words">
            {pkg.name} Website Demos
          </h1>

          <p className="text-muted dark:text-[#A8A8B8] text-base sm:text-xl max-w-2xl leading-relaxed">
            Pick a business type to see demos of that kind.
          </p>
        </div>
      </section>

      {/* Sub-Categories Grid */}
      <section className="w-full bg-[#0F1530] text-[#FAF8F4] py-16 sm:py-24 lg:py-28 border-0 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">Business Categories</h2>

          {/* Sub-categories are managed from Admin (/admin/services/sub-categories) with fallback defaults — new categories appear automatically across every tier page. Do NOT seed demos. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {subCategories.map((sub, idx) => {
              const subOwnImage = sub.imageUrl?.trim() || "";
              const matchedDemo = subOwnImage
                ? null
                : demosWithImages.find(
                    (d) => d.package === pkg.slug && d.category === sub.slug
                  ) || demosWithImages.find((d) => d.category === sub.slug);
              const rawImg = subOwnImage || matchedDemo?.imageUrl?.trim() || "";
              const imageSrc = rawImg ? optimizedImageUrl(rawImg) : "";

              return (
                <Link
                  key={sub.slug}
                  href={`/services/demos/${pkg.slug}/${sub.slug}`}
                  className="group rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/10 dark:border-white/15 overflow-hidden flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.22)] hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(0,0,0,0.35)] hover:border-lime/70 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime"
                >
                  <div className="w-full aspect-[16/10] overflow-hidden border-b border-black/10 dark:border-white/10 shrink-0">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={`${sub.name} website demos preview`}
                        width={800}
                        height={500}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        unoptimized={!imageSrc.includes("res.cloudinary.com")}
                      />
                    ) : (
                      <div className="w-full h-full bg-[#0F1530] dark:bg-[#0B0F24] flex items-center justify-center px-6">
                        <span className="text-3xl sm:text-4xl font-black tracking-[-0.04em] text-cream/90 text-center select-none">
                          {sub.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between">
                    <div>
                      <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lime text-ink border border-ink/15 mb-5">
                        {String(idx + 1).padStart(2, "0")} / {pkg.name}
                      </span>

                      <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-ink dark:text-cream mb-3">
                        {sub.name}
                      </h3>

                      <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed mb-6">
                        {sub.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-auto border-t border-black/10 dark:border-white/10 min-h-[44px] flex items-center">
                      <span className="inline-flex items-center gap-2 font-bold text-sm sm:text-base text-royal dark:text-lime group-hover:gap-3 transition-all duration-200">
                        <span>Browse demos</span>
                        <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
