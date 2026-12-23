"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ServiceDemoData, ServiceSubCategoryData } from "@/lib/api";
import { optimizedImageUrl } from "@/lib/images";

interface DemosGalleryProps {
  demos: ServiceDemoData[];
  subCategories?: ServiceSubCategoryData[];
}

const PACKAGE_TYPE_LABELS: Record<string, string> = {
  "single-page": "Simple",
  "multi-page": "Plus",
  "full-stack": "Full-Stack",
};

interface CategoryVisual {
  gradientClass: string;
  accentClass: string;
  iconPath: string;
}

const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  gym: {
    gradientClass: "from-[#0F1530] via-[#1B2552] to-[#2B3FE0]",
    accentClass: "text-lime",
    iconPath:
      "M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11",
  },
  salon: {
    gradientClass: "from-[#1A1412] via-[#3A1E1A] to-[#FF5C38]",
    accentClass: "text-cream",
    iconPath:
      "M6 6l12 12M6 18L18 6M7.5 7.5a2 2 0 11-2.8-2.8 2 2 0 012.8 2.8zm0 9a2 2 0 11-2.8 2.8 2 2 0 012.8-2.8z",
  },
  coaching: {
    gradientClass: "from-[#0F1530] via-[#1E3378] to-[#2B3FE0]",
    accentClass: "text-lime",
    iconPath:
      "M12 4L3 9l9 5 9-5-9-5zm-6 8.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5",
  },
  clinic: {
    gradientClass: "from-[#0F1530] via-[#17284E] to-[#2B3FE0]",
    accentClass: "text-lime",
    iconPath:
      "M12 6v12M6 12h12M4 12a8 8 0 1016 0 8 8 0 00-16 0z",
  },
  cafe: {
    gradientClass: "from-[#1E1410] via-[#4A261B] to-[#FF5C38]",
    accentClass: "text-cream",
    iconPath:
      "M4 10h12v5a4 4 0 01-4 4H8a4 4 0 01-4-4v-5zm12 1h2a2 2 0 110 4h-2M7 6c0-1 .8-1.5.8-2.5M11 6c0-1 .8-1.5.8-2.5",
  },
  furniture: {
    gradientClass: "from-[#141726] via-[#282D42] to-[#0F1530]",
    accentClass: "text-lime",
    iconPath:
      "M4 12V9a2 2 0 012-2h12a2 2 0 012 2v3M3 12h18v5H3v-5zm2 5v2m14-2v2",
  },
  bakery: {
    gradientClass: "from-[#23140F] via-[#592A1E] to-[#FF5C38]",
    accentClass: "text-cream",
    iconPath:
      "M5 17h14l-1-7a6 6 0 00-12 0l-1 7zm4-8.5V11m6-2.5V11M12 7v4",
  },
  construction: {
    gradientClass: "from-[#111111] via-[#2A231D] to-[#FF5C38]",
    accentClass: "text-lime",
    iconPath:
      "M4 16h16M6 16v-3a6 6 0 0112 0v3M12 7v3m-7 9h14",
  },
  cleaning: {
    gradientClass: "from-[#0F1530] via-[#1B336B] to-[#2B3FE0]",
    accentClass: "text-lime",
    iconPath:
      "M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3zm6 12l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z",
  },
};

const DEFAULT_VISUAL: CategoryVisual = {
  gradientClass: "from-[#0F1530] via-[#1B2A6B] to-[#2B3FE0]",
  accentClass: "text-lime",
  iconPath:
    "M12 3a9 9 0 100 18 9 9 0 000-18zm-9 9h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18",
};

function formatDisplayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.hostname.replace(/^www\./, "")}${path}`;
  } catch {
    return url.replace(/^https?:\/\//i, "");
  }
}

interface DeviceScreenProps {
  src: string;
  alt: string;
  categorySlug: string;
  width: number;
  height: number;
  sizes: string;
  iconSizeClass?: string;
}

function DeviceScreen({
  src,
  alt,
  categorySlug,
  width,
  height,
  sizes,
  iconSizeClass = "w-8 h-8",
}: DeviceScreenProps) {
  if (src) {
    const optimized = optimizedImageUrl(src);
    return (
      <Image
        src={optimized}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top"
        unoptimized={!optimized.includes("res.cloudinary.com")}
      />
    );
  }

  const visual = CATEGORY_VISUALS[categorySlug] || DEFAULT_VISUAL;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${visual.gradientClass} flex items-center justify-center p-3`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${iconSizeClass} ${visual.accentClass} opacity-90`}
        aria-hidden="true"
      >
        <path d={visual.iconPath} />
      </svg>
    </div>
  );
}

export default function DemosGallery({
  demos,
  subCategories = [],
}: DemosGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const prefersReducedMotion = useReducedMotion();

  const visibleDemos = useMemo(() => {
    return (Array.isArray(demos) ? demos : [])
      .filter((d) => d && d.visible !== false)
      .slice()
      .sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) {
          return a.featured ? -1 : 1;
        }
        return (a.order ?? 0) - (b.order ?? 0);
      });
  }, [demos]);

  const filterItems = useMemo(() => {
    const countMap = new Map<string, number>();
    visibleDemos.forEach((d) => {
      const slug = (d.category || "").trim().toLowerCase();
      if (slug) {
        countMap.set(slug, (countMap.get(slug) || 0) + 1);
      }
    });

    const knownSlugs = new Set<string>();
    const items: Array<{ slug: string; name: string; count: number }> = [];

    subCategories.forEach((sub) => {
      const slug = sub.slug.trim().toLowerCase();
      knownSlugs.add(slug);
      items.push({
        slug,
        name: sub.name,
        count: countMap.get(slug) || 0,
      });
    });

    // Include any demo categories not yet present in subCategories list
    countMap.forEach((count, slug) => {
      if (!knownSlugs.has(slug)) {
        items.push({
          slug,
          name: slug.charAt(0).toUpperCase() + slug.slice(1),
          count,
        });
      }
    });

    return items;
  }, [visibleDemos, subCategories]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    filterItems.forEach((item) => map.set(item.slug, item.name));
    return map;
  }, [filterItems]);

  const filteredDemos = useMemo(() => {
    if (selectedCategory === "all") return visibleDemos;
    return visibleDemos.filter(
      (d) => (d.category || "").trim().toLowerCase() === selectedCategory
    );
  }, [visibleDemos, selectedCategory]);

  // Keep section hidden if zero visible demos exist from backend/Admin
  if (visibleDemos.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-14 sm:py-20 lg:py-24 bg-cream dark:bg-[#0B0F24] border-t border-black/5 dark:border-white/10 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-3xl mb-8 sm:mb-10">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-royal dark:text-lime mb-3 block">
            PORTFOLIO SHOWCASE
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-ink dark:text-cream mb-4">
            Live Demo Gallery
          </h2>
          <p className="text-base sm:text-lg text-muted dark:text-[#A8A8B8] leading-relaxed">
            Real working websites for every kind of business — see how yours will
            look on desktop, tablet and mobile. Tap any design to see it live.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-10 sm:mb-12"
          role="group"
          aria-label="Filter live demos by category"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime ${
              selectedCategory === "all"
                ? "bg-navy text-cream dark:bg-lime dark:text-ink border-navy dark:border-lime shadow-sm"
                : "bg-[#FFFBF2] dark:bg-[#151C3B] text-ink/80 dark:text-cream/85 border-black/15 dark:border-white/15 hover:border-royal dark:hover:border-lime"
            }`}
          >
            All ({visibleDemos.length})
          </button>

          {filterItems.map((cat) => {
            const isActive = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={isActive}
                className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime ${
                  isActive
                    ? "bg-navy text-cream dark:bg-lime dark:text-ink border-navy dark:border-lime shadow-sm"
                    : "bg-[#FFFBF2] dark:bg-[#151C3B] text-ink/80 dark:text-cream/85 border-black/15 dark:border-white/15 hover:border-royal dark:hover:border-lime"
                }`}
              >
                {cat.name}
                {cat.count > 0 ? ` (${cat.count})` : ""}
              </button>
            );
          })}
        </div>

        {/* Device Gallery Grid: 1 col mobile/tablet, 2 wide cols desktop */}
        {filteredDemos.length > 0 ? (
          <motion.div
            layout={!prefersReducedMotion}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10"
          >
            <AnimatePresence mode="popLayout">
              {filteredDemos.map((demo, idx) => {
                const catSlug = (demo.category || "").trim().toLowerCase();
                const categoryLabel =
                  categoryNameMap.get(catSlug) || demo.category;
                const typeLabel =
                  PACKAGE_TYPE_LABELS[demo.package || "single-page"] ||
                  "Simple";

                const desktopSrc = (
                  demo.desktopImage ||
                  demo.imageUrl ||
                  ""
                ).trim();
                const tabletSrc = (demo.tabletImage || desktopSrc).trim();
                const mobileSrc = (demo.mobileImage || desktopSrc).trim();
                const displayUrl = formatDisplayUrl(demo.liveUrl);

                return (
                  <motion.div
                    key={demo._id || `${demo.liveUrl}-${idx}`}
                    layout={!prefersReducedMotion}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.96 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.3,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <a
                      href={demo.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block h-full rounded-[28px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 overflow-hidden shadow-[0_12px_32px_rgba(15,21,48,0.06)] dark:shadow-none hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(15,21,48,0.14)] dark:hover:shadow-[0_22px_48px_rgba(0,0,0,0.45)] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-royal dark:focus-visible:outline-lime"
                    >
                      {/* Device Composition Stage */}
                      <div className="relative w-full bg-[#F4ECE0] dark:bg-[#0E142D] border-b border-black/10 dark:border-white/10 px-4 pt-5 pb-6 sm:px-6 sm:pt-7 sm:pb-8 overflow-hidden">
                        {/* Desktop & Tablet (sm+): Desktop browser center-back, Tablet left overlap, Phone right overlap */}
                        <div className="hidden sm:flex relative items-end justify-center aspect-[16/10] w-full">
                          {/* 1. Desktop Browser Frame */}
                          <div className="relative z-10 w-[84%] mb-2 rounded-xl border border-black/15 dark:border-white/15 bg-navy shadow-[0_18px_38px_rgba(15,21,48,0.22)] overflow-hidden -rotate-[0.6deg] group-hover:rotate-0 transition-transform duration-300">
                            <div className="flex items-center gap-2 px-3 py-2 bg-[#141A38] border-b border-white/10">
                              <div
                                className="flex items-center gap-1.5 shrink-0"
                                aria-hidden="true"
                              >
                                <span className="w-2.5 h-2.5 rounded-full bg-coral" />
                                <span className="w-2.5 h-2.5 rounded-full bg-lime" />
                                <span className="w-2.5 h-2.5 rounded-full bg-royal" />
                              </div>
                              <div className="flex-1 min-w-0 px-2.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-cream/80 truncate">
                                {displayUrl}
                              </div>
                            </div>
                            <div className="w-full aspect-[16/10] bg-navy overflow-hidden">
                              <DeviceScreen
                                src={desktopSrc}
                                alt={`${demo.title} desktop website preview`}
                                categorySlug={catSlug}
                                width={960}
                                height={600}
                                sizes="(max-width: 1024px) 85vw, 42vw"
                                iconSizeClass="w-10 h-10"
                              />
                            </div>
                          </div>

                          {/* 2. Tablet Frame (overlapping left) */}
                          <div className="absolute left-1 bottom-0 z-20 w-[30%] rounded-2xl p-1.5 bg-[#121730] border border-white/15 shadow-[0_16px_32px_rgba(0,0,0,0.38)] -rotate-3 translate-y-1 group-hover:rotate-0 group-hover:translate-y-0 transition-transform duration-300">
                            <div className="flex justify-center pb-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/25" />
                            </div>
                            <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-navy">
                              <DeviceScreen
                                src={tabletSrc}
                                alt={`${demo.title} tablet website preview`}
                                categorySlug={catSlug}
                                width={420}
                                height={560}
                                sizes="(max-width: 1024px) 30vw, 15vw"
                                iconSizeClass="w-7 h-7"
                              />
                            </div>
                          </div>

                          {/* 3. Phone Frame (overlapping right) */}
                          <div className="absolute right-1 bottom-0 z-30 w-[20%] rounded-[18px] p-1.5 bg-[#0A0E22] border border-white/20 shadow-[0_18px_34px_rgba(0,0,0,0.45)] rotate-3 translate-y-1 group-hover:rotate-0 group-hover:translate-y-0 transition-transform duration-300">
                            <div className="flex justify-center pb-1">
                              <span className="w-6 h-1 rounded-full bg-white/25" />
                            </div>
                            <div className="w-full aspect-[9/18] rounded-[12px] overflow-hidden bg-navy">
                              <DeviceScreen
                                src={mobileSrc}
                                alt={`${demo.title} mobile website preview`}
                                categorySlug={catSlug}
                                width={280}
                                height={560}
                                sizes="(max-width: 1024px) 22vw, 11vw"
                                iconSizeClass="w-6 h-6"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Simplified Mobile Composition (<640px): Desktop frame behind smaller, Phone frame in front */}
                        <div className="sm:hidden relative flex items-end justify-start aspect-[16/10] w-full">
                          {/* Smaller Desktop Frame */}
                          <div className="relative z-10 w-[84%] mb-1 rounded-xl border border-black/15 dark:border-white/15 bg-navy shadow-lg overflow-hidden -rotate-[0.8deg] group-hover:rotate-0 transition-transform duration-300">
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#141A38] border-b border-white/10">
                              <span className="w-2 h-2 rounded-full bg-coral shrink-0" />
                              <span className="w-2 h-2 rounded-full bg-lime shrink-0" />
                              <span className="w-2 h-2 rounded-full bg-royal shrink-0" />
                              <span className="ml-1 flex-1 min-w-0 text-[9px] font-mono text-cream/75 truncate">
                                {displayUrl}
                              </span>
                            </div>
                            <div className="w-full aspect-[16/10] bg-navy overflow-hidden">
                              <DeviceScreen
                                src={desktopSrc}
                                alt={`${demo.title} desktop preview`}
                                categorySlug={catSlug}
                                width={640}
                                height={400}
                                sizes="85vw"
                                iconSizeClass="w-8 h-8"
                              />
                            </div>
                          </div>

                          {/* Phone Frame in Front */}
                          <div className="absolute right-0 bottom-0 z-20 w-[31%] rounded-[15px] p-1 bg-[#0A0E22] border border-white/20 shadow-[0_14px_28px_rgba(0,0,0,0.45)] rotate-2 group-hover:rotate-0 transition-transform duration-300">
                            <div className="flex justify-center pb-0.5">
                              <span className="w-5 h-0.5 rounded-full bg-white/25" />
                            </div>
                            <div className="w-full aspect-[9/18] rounded-[11px] overflow-hidden bg-navy">
                              <DeviceScreen
                                src={mobileSrc}
                                alt={`${demo.title} mobile preview`}
                                categorySlug={catSlug}
                                width={240}
                                height={480}
                                sizes="32vw"
                                iconSizeClass="w-5 h-5"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tile Metadata + Always-visible mobile / hover-reveal desktop CTA */}
                      <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span className="inline-block font-mono text-[11px] uppercase font-bold tracking-[0.14em] px-3 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                              {categoryLabel}
                            </span>
                            <span className="inline-block font-mono text-[11px] uppercase font-bold tracking-[0.12em] px-3 py-1 rounded-full bg-cream dark:bg-[#0B0F24] text-royal dark:text-[#7888FF] border border-black/10 dark:border-white/15">
                              {typeLabel}
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-ink dark:text-cream mb-1.5 break-words">
                            {demo.title}
                          </h3>

                          {demo.description && (
                            <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] line-clamp-1">
                              {demo.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-4">
                          <span className="font-mono text-xs text-muted dark:text-[#A8A8B8] truncate">
                            {displayUrl}
                          </span>
                          <span className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full bg-coral group-hover:bg-coral-hover text-white font-bold text-xs sm:text-sm shrink-0 shadow-xs opacity-100 translate-y-0 [@media(hover:hover)]:lg:opacity-0 [@media(hover:hover)]:lg:translate-y-2 [@media(hover:hover)]:lg:group-hover:opacity-100 [@media(hover:hover)]:lg:group-hover:translate-y-0 [@media(hover:hover)]:lg:group-focus-visible:opacity-100 [@media(hover:hover)]:lg:group-focus-visible:translate-y-0 transition-all duration-300">
                            View Live Demo <span className="ml-1.5" aria-hidden="true">↗</span>
                          </span>
                        </div>
                      </div>
                    </a>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-[24px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 p-8 sm:p-10 text-center">
            <p className="text-base sm:text-lg font-bold text-ink dark:text-cream mb-4">
              No demos in this category yet — pick another filter or reach out for a custom sample.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-navy text-cream dark:bg-lime dark:text-ink font-bold text-sm cursor-pointer"
            >
              Show all demos
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
