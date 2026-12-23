"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ServiceDemoData, ServiceSubCategoryData } from "@/lib/api";
import DemoCard from "@/components/services/DemoCard";

interface DemoFilterGridProps {
  packageSlug: string;
  packageName: string;
  demos: ServiceDemoData[];
  subCategories: ServiceSubCategoryData[];
}

export default function DemoFilterGrid({
  packageName,
  demos,
  subCategories,
}: DemoFilterGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawCategory = (searchParams.get("category") || "").trim().toLowerCase();

  const selectedCategory = useMemo(() => {
    if (!rawCategory) return "all";
    const match = subCategories.find((c) => c.slug === rawCategory);
    return match ? match.slug : "all";
  }, [rawCategory, subCategories]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    subCategories.forEach((sub) => {
      map.set(sub.slug, sub.name);
    });
    return map;
  }, [subCategories]);

  const countsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    demos.forEach((d) => {
      const key = (d.category || "").trim().toLowerCase();
      if (key) {
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });
    return counts;
  }, [demos]);

  const orderedPills = useMemo(() => {
    const withDemos = subCategories.filter(
      (sub) => (countsByCategory.get(sub.slug) || 0) > 0
    );
    const withoutDemos = subCategories.filter(
      (sub) => (countsByCategory.get(sub.slug) || 0) === 0
    );
    return [...withDemos, ...withoutDemos];
  }, [subCategories, countsByCategory]);

  const filteredDemos = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? demos
        : demos.filter(
            (d) => (d.category || "").trim().toLowerCase() === selectedCategory
          );
    return list.slice().sort((a, b) => {
      const featDiff =
        Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featDiff !== 0) return featDiff;
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }, [demos, selectedCategory]);

  const handleSelectCategory = (slug: string) => {
    if (slug === "all") {
      router.replace(pathname, { scroll: false });
      return;
    }
    router.replace(`${pathname}?category=${encodeURIComponent(slug)}`, {
      scroll: false,
    });
  };

  const selectedSub =
    selectedCategory === "all"
      ? null
      : subCategories.find((c) => c.slug === selectedCategory) || null;

  return (
    <div>
      {/* Category Filter Pills */}
      <div
        className="flex flex-wrap items-center gap-2.5 mb-8 sm:mb-10"
        role="group"
        aria-label="Filter demos by business type"
      >
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          aria-pressed={selectedCategory === "all"}
          className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-lime ${
            selectedCategory === "all"
              ? "bg-lime text-ink border-lime shadow-sm"
              : "bg-[#161D3D] text-cream/85 border-white/15 hover:border-lime/60 hover:text-white"
          }`}
        >
          All{demos.length > 0 ? ` (${demos.length})` : ""}
        </button>

        {orderedPills.map((sub) => {
          const count = countsByCategory.get(sub.slug) || 0;
          const isActive = selectedCategory === sub.slug;

          return (
            <button
              key={sub.slug}
              type="button"
              onClick={() => handleSelectCategory(sub.slug)}
              aria-pressed={isActive}
              className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-lime ${
                isActive
                  ? "bg-lime text-ink border-lime shadow-sm"
                  : "bg-[#161D3D] text-cream/85 border-white/15 hover:border-lime/60 hover:text-white"
              }`}
            >
              {sub.name}
              {count > 0 ? ` (${count})` : ""}
            </button>
          );
        })}
      </div>

      {/* Demos Grid or Empty State */}
      {filteredDemos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredDemos.map((demo, idx) => (
            <DemoCard
              key={demo._id || `${demo.liveUrl}-${idx}`}
              title={demo.title}
              category={demo.category}
              categoryLabel={categoryNameMap.get(demo.category) || demo.category}
              description={demo.description}
              liveUrl={demo.liveUrl}
              featured={demo.featured}
              imageUrl={demo.desktopImage || demo.imageUrl}
            />
          ))}
        </div>
      ) : (
        /* Demos are added later from Admin (/admin/services/demos) — this view stays live with an empty state until demos exist. Do NOT seed demos. */
        <div className="max-w-2xl mx-auto rounded-[24px] sm:rounded-[28px] bg-[#FFFBF2] dark:bg-[#151C3B] text-ink dark:text-cream border border-black/15 dark:border-white/15 p-8 sm:p-12 text-center shadow-[10px_12px_0_#070A18]">
          <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-lime text-ink border border-ink/15 mb-5">
            {selectedSub ? `${packageName} · ${selectedSub.name}` : packageName}
          </span>
          <p className="text-xl sm:text-2xl font-black tracking-tight text-ink dark:text-cream mb-6 leading-snug">
            Demos coming soon — I&apos;m building fresh demos for this business
            type.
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
  );
}
