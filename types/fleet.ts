import type { Locale } from "@/i18n/routing";

// Text the API sends in every locale, whatever Accept-Language says.
export type Translated = Record<Locale, string>;

// Amounts are in minor units: 38000 AED is 380.00 AED.
export type Money = {
  amount: number;
  currency: string;
};

export type AircraftCategory =
  | "lsa"
  | "gyrocopter"
  | "paramotor"
  | "powered_parachute"
  | "drone";

// Only "available" has been seen from the API so far.
export type AircraftStatus = "available" | (string & {});

// An aircraft from GET /v1/aircraft.
export type Aircraft = {
  id: number;
  // The URL slug, e.g. "autogyro-calidus".
  slug: string;
  category: AircraftCategory;
  name: Translated;
  description: Translated;
  status: AircraftStatus;
  // Always null and [] so far; tighten these once the API sends real values.
  maintenance: unknown;
  retired_at: string | null;
  images: {
    id: number;
    sort_order: number;
    url: string;
  }[];
  // Bookable as a flight with a Falcons pilot (adds pilot_fee_per_hour).
  pilot_allowed: boolean;
  seats_with_pilot: number;
  self_fly_allowed: boolean;
  seats_self_fly: number;
  cruise_speed_kmh: number;
  max_altitude_ft: number;
  fuel: Translated;
  licence: Translated;
  hourly_price: Money;
  pilot_fee_per_hour: Money;
  min_hours: number;
  max_hours: number;
  highlights: Translated[];
  self_fly_requirements: Translated[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type AircraftListResponse = {
  success: boolean;
  message: string;
  data: { aircraft: Aircraft[] };
};

// An aircraft from GET /v1/aircraft/{key}, where key is the id or the slug.
// Its images also carry a caption, null in each locale so far.
export type AircraftDetail = Omit<Aircraft, "images"> & {
  images: (Aircraft["images"][number] & {
    caption: Record<Locale, string | null>;
  })[];
};

export type AircraftResponse = {
  success: boolean;
  message: string;
  data: { aircraft: AircraftDetail };
};
