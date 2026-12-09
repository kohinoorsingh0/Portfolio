export type Region = "in" | "intl";

let inflightRegionPromise: Promise<Region> | null = null;

function readStoredRegion(): Region | null {
  try {
    const stored = window.sessionStorage.getItem("region");
    if (stored === "in" || stored === "intl") {
      return stored;
    }
  } catch {
    // Ignore storage access errors (e.g. restricted browsing contexts)
  }
  return null;
}

function writeStoredRegion(region: Region): void {
  try {
    window.sessionStorage.setItem("region", region);
  } catch {
    // Ignore storage access errors
  }
}

function detectTimezoneRegion(): Region {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz === "Asia/Kolkata" ? "in" : "intl";
  } catch {
    return "intl";
  }
}

/**
 * Detects visitor region ("in" for India, "intl" for everyone else) once per session:
 * 1. Returns cached sessionStorage value if present
 * 2. Fetches https://ipapi.co/json/ with a 3-second AbortController timeout
 * 3. Falls back to browser timezone (Asia/Kolkata -> "in", else "intl")
 * 4. Persists detected region in sessionStorage
 */
export async function getRegion(): Promise<Region> {
  if (typeof window === "undefined") {
    return "intl";
  }

  const cached = readStoredRegion();
  if (cached) {
    return cached;
  }

  if (inflightRegionPromise) {
    return inflightRegionPromise;
  }

  inflightRegionPromise = (async (): Promise<Region> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3000);

    try {
      const res = await fetch("https://ipapi.co/json/", {
        method: "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        throw new Error(`Region lookup failed with status ${res.status}`);
      }

      const data = (await res.json()) as { country_code?: string };
      const detected: Region = data?.country_code === "IN" ? "in" : "intl";
      writeStoredRegion(detected);
      return detected;
    } catch {
      const fallback = detectTimezoneRegion();
      writeStoredRegion(fallback);
      return fallback;
    } finally {
      window.clearTimeout(timeoutId);
      inflightRegionPromise = null;
    }
  })();

  return inflightRegionPromise;
}
