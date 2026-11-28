import type { Locale } from "@/i18n/routing";
import type { Aircraft, Money, Translated } from "@/types/fleet";

export type TrialRouteCategory =
  | "desert"
  | "mountain"
  | "city"
  | "sunrise"
  | "night";

// A scenic route from GET /v1/trial-routes, sold by the seat and flown by a
// Falcons pilot.
export type TrialRoute = {
  id: number;
  // The URL slug, e.g. "sunrise-desert".
  slug: string;
  category: TrialRouteCategory;
  aircraft: Pick<Aircraft, "id" | "slug" | "category" | "name">;
  name: Translated;
  description: Translated;
  duration_minutes: number;
  seat_price: Money;
  seats: number;
  // ISO weekdays, 1 (Monday) to 7 (Sunday).
  operating_days: number[];
  // "HH:mm", local time.
  departure_times: string[];
  highlights: Translated[];
  images: {
    id: number;
    sort_order: number;
    url: string;
  }[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

// A route from GET /v1/trial-routes/{key}, where key is the id or the slug.
// Its images also carry a caption, null in each locale so far.
export type TrialRouteDetail = Omit<TrialRoute, "images"> & {
  images: (TrialRoute["images"][number] & {
    caption: Record<Locale, string | null>;
  })[];
};

export type TrialRouteResponse = {
  success: boolean;
  message: string;
  data: { trial_route: TrialRouteDetail };
};

export type TrialRouteListResponse = {
  success: boolean;
  message: string;
  data: { trial_routes: TrialRoute[] };
};
