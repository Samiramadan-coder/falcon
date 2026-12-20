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

// <Image> props for a photo set in the dashboard, or null while it has none.
// URLs outside the API's storage load as-is, since next/image would reject
// them.
export function dashboardImage(image: SiteImage | string | null | undefined) {
  const url = imageUrl(image);
  if (!url) return null;
  return {
    src: url,
    unoptimized: !storagePrefix || !url.startsWith(storagePrefix),
  };
}
