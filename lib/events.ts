import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { publicCache } from "@/lib/api/public-cache";
import { NotFoundError } from "@/lib/api/errors";
import type {
  ClubEvent,
  EventListResponse,
  EventResponse,
  EventType,
  EventWhen,
} from "@/types/events";

// The events, optionally narrowed by date and price. A null filter is left
// out of the query, so the API doesn't narrow by it.
export async function getEvents({
  when = null,
  type = null,
}: {
  when?: EventWhen | null;
  type?: EventType | null;
} = {}): Promise<ClubEvent[]> {
  const { data } = await api.get<EventListResponse>("/v1/events", {
    ...publicCache,
    query: { when, type },
  });
  return data.events;
}

// One event by slug (the API also takes the id). Cached per request, so
// generateMetadata and the page share a single call. Unknown slugs 404
// (not-found.tsx).
export const getEvent = cache(async (slug: string): Promise<ClubEvent> => {
  try {
    const { data } = await api.get<EventResponse>(
      `/v1/events/${encodeURIComponent(slug)}`,
    );
    return data.event;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});
