import { createLoader, parseAsStringLiteral } from "nuqs/server";
import type { AircraftCategory } from "@/types/fleet";

// The fleet filter tabs; each maps to `Pages.Fleet.filters.<category>`.
export const aircraftCategories = [
  "lsa",
  "gyrocopter",
  "paramotor",
  "powered_parachute",
  "drone",
] as const satisfies readonly AircraftCategory[];

// ?category=gyrocopter, sent on to the API. No param, or an unknown value,
// means all aircraft. Shared by the fleet page (server) and FleetBrowser.
export const fleetSearchParams = {
  category: parseAsStringLiteral(aircraftCategories),
};

export const loadFleetSearchParams = createLoader(fleetSearchParams);
