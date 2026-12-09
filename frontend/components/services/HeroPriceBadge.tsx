"use client";

import { useEffect, useState } from "react";
import { getRegion, Region } from "@/lib/region";

interface HeroPriceBadgeProps {
  priceInr: number;
  priceUsd: number;
}

export default function HeroPriceBadge({
  priceInr,
  priceUsd,
}: HeroPriceBadgeProps) {
  const [region, setRegion] = useState<Region>("intl");

  useEffect(() => {
    let active = true;
    getRegion().then((detected) => {
      if (active) {
        setRegion(detected);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // The other region's prices exist in the page data (unavoidable with client-side detection) but are never displayed.
  const label =
    region === "in"
      ? `Starting at ₹${priceInr.toLocaleString("en-IN")}`
      : `Starting at $${priceUsd.toLocaleString("en-US")}`;

  return (
    <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-lime text-ink border border-ink/15 dark:border-lime/40 font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_5px_0_#14121F] dark:shadow-[4px_5px_0_#050814] select-none tabular-nums">
      <span>{label}</span>
    </div>
  );
}
