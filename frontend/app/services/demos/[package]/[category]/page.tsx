import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { constructMetadata, siteUrl } from "@/lib/seo";
import { PACKAGES } from "@/lib/demoCategories";
import { getServiceDemosByPackage, getSubCategories } from "@/lib/api";
import DemoCard from "@/components/services/DemoCard";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ package: string; category: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { package: pkgSlug, category: catSlug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === pkgSlug);
  const subCategories = await getSubCategories();
  const sub = subCategories.find((c) => c.slug === catSlug);

  if (!pkg || !sub) {
    return {
      title: "Demos Not Found",
    };
  }

  return constructMetadata({
    title: `${pkg.name} ${sub.name} Website Demos`,
    description: `See real ${pkg.name.toLowerCase()} ${sub.name.toLowerCase()} websites — pick one and I'll customise it with your details.`,
    canonicalUrl: `${siteUrl}/services/demos/${pkg.slug}/${sub.slug}`,
    image: "/images/og-image.png",
  });
}

export default async function CategoryDemosPage({ params }: PageProps) {
  const { package: pkgSlug, category: catSlug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === pkgSlug);
  const subCategories = await getSubCategories();
  const sub = subCategories.find((c) => c.slug === catSlug);

  if (!pkg || !sub) {
    notFound();
  }

  const demos = await getServiceDemosByPackage(pkg.slug, sub.slug);
  const visibleDemos = demos
    .filter((d) => d && d.visible !== false)
    .sort((a, b) => {
      const featDiff =
        Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featDiff !== 0) return featDiff;
      return (a.order ?? 0) - (b.order ?? 0);
    });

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
            href={`/services/demos/${pkg.slug}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] border-b-2 border-royal dark:border-[#7888FF] pb-0.5 hover:opacity-80 transition-opacity mb-8"
          >
            ← {pkg.name} demos
          </Link>

          <div className="flex items-center gap-3.5 mb-5 sm:mb-7">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C8F542] text-[#2B3FE0] font-mono text-xs sm:text-sm font-bold flex items-center justify-center select-none shadow-xs">
              05
            </span>
            <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-muted dark:text-[#A8A8B8]">
              / {pkg.name.toUpperCase()} · {sub.name.toUpperCase()}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[84px] font-black tracking-[-0.05em] leading-[0.94] text-ink dark:text-cream mb-6 max-w-4xl break-words">
            {pkg.name} {sub.name} Website Demos
          </h1>

          <p className="text-muted dark:text-[#A8A8B8] text-base sm:text-xl max-w-2xl leading-relaxed">
            Real websites, built for real businesses — pick one you like and
            I&apos;ll customise it with your details.
          </p>
        </div>
      </section>

      {/* Demos Grid or Empty State */}
      <section className="w-full bg-[#0F1530] text-[#FAF8F4] py-16 sm:py-24 lg:py-28 border-0 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">
            {pkg.name} {sub.name} Demos
          </h2>

          {visibleDemos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {visibleDemos.map((demo, idx) => (
                <DemoCard
                  key={demo._id || `${demo.liveUrl}-${idx}`}
                  title={demo.title}
                  category={demo.category}
                  categoryLabel={sub.name}
                  description={demo.description}
                  liveUrl={demo.liveUrl}
                  featured={demo.featured}
                  imageUrl={demo.imageUrl}
                />
              ))}
            </div>
          ) : (
            /* Demos are added later from Admin (/admin/services/demos) — this page stays live but empty until the first demo of this package + category exists. Do NOT seed demos. */
            <div className="max-w-2xl mx-auto rounded-[24px] sm:rounded-[28px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/15 dark:border-white/15 p-8 sm:p-12 text-center shadow-[10px_12px_0_#070A18]">
              <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lime text-ink border border-ink/15 mb-5">
                {pkg.name} · {sub.name}
              </span>
              <p className="text-xl sm:text-2xl font-black tracking-tight text-ink dark:text-cream mb-6 leading-snug">
                Demos coming soon — I&apos;m building fresh demos for this
                business type.
              </p>
              <a
                href="https://www.instagram.com/digital_kohinoor/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] gap-2.5 px-7 py-3.5 rounded-full bg-coral hover:bg-coral-hover text-white font-bold text-sm sm:text-base transition-all duration-200 shadow-md hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>DM @digital_kohinoor to see samples</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
