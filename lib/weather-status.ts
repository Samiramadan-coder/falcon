import type { WeatherStatus } from "@/types/weather";

export const rank: Record<WeatherStatus, number> = {
  good: 0,
  caution: 1,
  no_flying: 2,
};

// The best of several statuses: the airfield is open while any aircraft
// category can fly.
export const best = (statuses: WeatherStatus[]): WeatherStatus =>
  statuses.reduce<WeatherStatus>(
    (acc, status) => (rank[status] < rank[acc] ? status : acc),
    "no_flying",
  );

const compass = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;

// 313° → "nw", for the wind's "from" direction.
export const compassPoint = (degrees: number) =>
  compass[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];

export const statusTextClass: Record<WeatherStatus, string> = {
  good: "text-success",
  caution: "text-primary",
  no_flying: "text-danger",
};

export const dotClass: Record<WeatherStatus, string> = {
  good: "bg-success",
  caution: "bg-primary",
  no_flying: "bg-danger",
};
