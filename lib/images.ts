import type { StaticImageData } from "next/image";

// next.config.ts lets next/image optimize only the API's /storage/ uploads.
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const storagePrefix = apiUrl ? new URL("/storage/", apiUrl).href : null;

// <Image> props for a photo the dashboard can replace: its URL when set,
// otherwise our bundled fallback (which keeps its blur placeholder). URLs
// outside the API's storage load as-is, since next/image would reject them.
export function dashboardImage(
  url: string | null | undefined,
  fallback: StaticImageData,
) {
  if (!url) return { src: fallback, placeholder: "blur" as const };
  return {
    src: url,
    placeholder: "empty" as const,
    unoptimized: !storagePrefix || !url.startsWith(storagePrefix),
  };
}
