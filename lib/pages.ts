import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type { ContentPage, ContentPageResponse } from "@/types/pages";

// The pages served under /legal/[slug]; the slugs match the dashboard's
// footer links (/legal/terms...). Other slugs 404 there.
export const legalSlugs = ["terms", "privacy", "cancellation", "waiver"];

// A content page by slug. Public and the same in every language, so it skips
// the auth cookie and shares one Data Cache entry. Cached per request too, so
// generateMetadata and the page share a single call. Unknown slugs 404.
export const getContentPage = cache(
  async (slug: string): Promise<ContentPage> => {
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
      if (error instanceof NotFoundError) notFound();
      throw error;
    }
  },
);
