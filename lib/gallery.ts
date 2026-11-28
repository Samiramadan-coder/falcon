import "server-only";

import { api } from "@/lib/api/client";
import type {
  GalleryAlbum,
  GalleryCategory,
  GalleryListResponse,
} from "@/types/gallery";

// The albums, optionally narrowed to one category. A null category is left
// out of the query, so the API returns them all.
export async function getGalleryAlbums({
  category = null,
}: {
  category?: GalleryCategory | null;
} = {}): Promise<GalleryAlbum[]> {
  const { data } = await api.get<GalleryListResponse>("/v1/gallery", {
    query: { category },
    auth: false,
  });
  return data.albums;
}
