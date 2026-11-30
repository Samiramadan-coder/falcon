import "server-only";

import { cache } from "react";
import { notFound, unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type { ContentPage, ContentPageResponse } from "@/types/pages";

// GET /v1/pages/{slug} (about, terms, privacy, cancellation, waiver). Public
// and the same in every language, so it skips the auth cookie and shares one
// Data Cache entry. Cached per request too, so generateMetadata and the page
// share a single call. Null when the API has no such page.
const fetchContentPage = cache(
  async (slug: string): Promise<ContentPage | null> => {
    try {
      const { data } = await api.get<ContentPageResponse>(
        `/v1/pages/${encodeURIComponent(slug)}`,
        {
          auth: false,
          locale: "en",
          next: { revalidate: 300, tags: [`page:${slug}`] },
        },
      );
      return data.page;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

// A page made entirely of API content (/legal/[slug]). Unknown and
// unpublished slugs 404; other failures reach the route's error.tsx.
export async function getContentPage(slug: string): Promise<ContentPage> {
  const page = await fetchContentPage(slug);
  if (!page || page.is_published === false) notFound();
  return page;
}

// For designed pages that only take their text from the API (/about): null
// when the page is missing, unpublished or the API is down, so they keep
// their own copy instead of failing.
export async function getOptionalContentPage(
  slug: string,
): Promise<ContentPage | null> {
  try {
    const page = await fetchContentPage(slug);
    return page?.is_published === false ? null : page;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[pages] ${slug} failed to load`, error);
    return null;
  }
}
