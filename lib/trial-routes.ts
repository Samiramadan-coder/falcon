import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { publicCache } from "@/lib/api/public-cache";
import { NotFoundError } from "@/lib/api/errors";
import type {
  TrialRouteCategory,
  TrialRouteListResponse,
  TrialRouteResponse,
} from "@/types/trial-routes";

// The trial routes, optionally narrowed to one category. A null category is
// left out of the query, so the API returns every route.
export async function getTrialRoutes(
  category: TrialRouteCategory | null = null,
) {
  const { data } = await api.get<TrialRouteListResponse>("/v1/trial-routes", {
    ...publicCache,
    query: { category },
  });
  // Archived routes are no longer sold; the API isn't trusted to drop them.
  return data.trial_routes.filter((route) => !route.archived);
}

// One route by slug (the API also takes the id). Cached per request, so
// generateMetadata and the page share a single call. Unknown and archived
// slugs 404.
export const getTrialRoute = cache(async (slug: string) => {
  let route;
  try {
    const { data } = await api.get<TrialRouteResponse>(
      `/v1/trial-routes/${encodeURIComponent(slug)}`,
    );
    route = data.trial_route;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  if (route.archived) notFound();
  return route;
});
