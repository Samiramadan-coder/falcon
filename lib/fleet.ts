import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { publicCache } from "@/lib/api/public-cache";
import { NotFoundError } from "@/lib/api/errors";
import type {
  AircraftCategory,
  AircraftListResponse,
  AircraftResponse,
} from "@/types/fleet";

// The fleet, optionally narrowed to one category. A null category is left out
// of the query, so the API returns every aircraft.
export async function getFleet(category: AircraftCategory | null = null) {
  const { data } = await api.get<AircraftListResponse>("/v1/aircraft", {
    ...publicCache,
    query: { category },
  });
  return data.aircraft;
}

// One aircraft by slug (the API also takes the id). Cached per request, so
// generateMetadata and the page share a single call. Unknown slugs 404.
export const getAircraft = cache(async (slug: string) => {
  try {
    const { data } = await api.get<AircraftResponse>(
      `/v1/aircraft/${encodeURIComponent(slug)}`,
    );
    return data.aircraft;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});
