import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { constructMetadata, siteUrl } from "@/lib/seo";
import { PACKAGES } from "@/lib/demoCategories";
import { getServiceDemosByPackage, getSubCategories } from "@/lib/api";
import DemoFilterGrid from "@/components/services/DemoFilterGrid";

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
    getServiceDemosByPackage(pkg.slug),
    getSubCategories(),
  ]);

  const visibleDemos = demos.filter((d) => d && d.visible !== false);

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

      {/* Filtered Demos Grid */}
      <section className="w-full bg-[#0F1530] text-[#FAF8F4] py-16 sm:py-24 lg:py-28 border-0 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">{pkg.name} Demos</h2>

          <Suspense fallback={null}>
            <DemoFilterGrid
              packageSlug={pkg.slug}
              packageName={pkg.name}
              demos={visibleDemos}
              subCategories={subCategories}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
