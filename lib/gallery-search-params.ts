import { createLoader, parseAsStringLiteral } from "nuqs/server";
import type { GalleryCategory } from "@/types/gallery";

// The category tabs besides "All"; each maps to
// `Pages.Gallery.categories.<category>`.
export const galleryCategories = [
  "flight",
  "course",
  "event",
  "behind_the_scenes",
] as const satisfies readonly GalleryCategory[];

// ?category=flight. No category, or an unknown one, means every album.
// Shared by the gallery page (server) and GalleryBrowser.
export const gallerySearchParams = {
  category: parseAsStringLiteral(galleryCategories),
};

export const loadGallerySearchParams = createLoader(gallerySearchParams);
