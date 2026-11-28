import type { Locale } from "@/i18n/routing";
import type { Translated } from "@/types/fleet";

// GET /v1/gallery?category=; leaving it out returns every album.
export type GalleryCategory = "flight" | "course" | "event" | "behind_the_scenes";

// An album from GET /v1/gallery.
export type GalleryAlbum = {
  id: number;
  slug: string;
  category: GalleryCategory;
  title: Translated;
  location: Translated;
  // A plain date, e.g. "2026-08-15".
  taken_on: string;
  // Assumed to match event images; every album is empty for now.
  images: {
    id: number;
    url: string;
    caption: Record<Locale, string | null>;
    sort_order: number;
  }[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type GalleryListResponse = {
  success: boolean;
  message: string;
  data: { albums: GalleryAlbum[] };
};
