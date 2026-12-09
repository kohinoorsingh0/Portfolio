/**
 * Inserts Cloudinary automatic format & quality transformations (`f_auto,q_auto`)
 * on `res.cloudinary.com` `/upload/` URLs when not already present.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizedImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;

  try {
    const parsed = new URL(trimmed);
    const marker = "/upload/";
    if (
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.includes(marker)
    ) {
      const idx = parsed.pathname.indexOf(marker);
      const after = parsed.pathname.slice(idx + marker.length);
      if (!after.includes("f_auto") && !after.includes("q_auto")) {
        parsed.pathname =
          parsed.pathname.slice(0, idx + marker.length) +
          "f_auto,q_auto/" +
          after;
        return parsed.toString();
      }
    }
  } catch {
    // Return original string if not a valid URL
  }

  return trimmed;
}
