import type { StaticImageData } from "next/image";
import type { SiteImage } from "@/types/site-config";

// next.config.ts lets next/image optimize only the API's /storage/ uploads.
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const storagePrefix = apiUrl ? new URL("/storage/", apiUrl).href : null;

// A dashboard upload's URL. Some fields send the upload object, older ones
// a bare URL; anything else (empty, malformed) counts as unset.
export function imageUrl(
  image: SiteImage | string | null | undefined,
): string | undefined {
  const url = typeof image === "string" ? image : image?.url;
  return typeof url === "string" && url ? url : undefined;
}

// <Image> props for a photo the dashboard can replace: its URL when set,
// otherwise our bundled fallback (which keeps its blur placeholder). URLs
// outside the API's storage load as-is, since next/image would reject them.
export function dashboardImage(
  image: SiteImage | string | null | undefined,
  fallback: StaticImageData,
) {
  const url = imageUrl(image);
  if (!url) return { src: fallback, placeholder: "blur" as const };
  return {
    src: url,
    placeholder: "empty" as const,
    unoptimized: !storagePrefix || !url.startsWith(storagePrefix),
  };
}
