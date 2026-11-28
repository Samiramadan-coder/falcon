import type { Locale } from "@/i18n/routing";
import type { Money, Translated } from "@/types/fleet";

// GET /v1/events?when=; leaving it out returns every event.
export type EventWhen = "upcoming" | "past";

// GET /v1/events?type=; leaving it out returns free and paid events.
export type EventType = "free" | "paid";

// An event from GET /v1/events.
export type ClubEvent = {
  id: number;
  // The URL slug, e.g. "desert-fly-in".
  slug: string;
  name: Translated;
  description: Translated;
  // ISO 8601 with the UAE offset, e.g. "2026-11-30T16:00:00+04:00".
  starts_at: string;
  ends_at: string;
  location: Translated;
  capacity: number;
  spots_left: number;
  is_free: boolean;
  // 0 for free events.
  price: Money;
  max_tickets_per_member: number;
  agenda: {
    // "HH:mm", local time.
    time: string;
    title: Translated;
  }[];
  included: Translated[];
  audience: Translated;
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

export type EventListResponse = {
  success: boolean;
  message: string;
  data: { events: ClubEvent[] };
};

// An event from GET /v1/events/{key}, where key is the id or the slug. Same
// shape as a list item.
export type EventResponse = {
  success: boolean;
  message: string;
  data: { event: ClubEvent };
};
