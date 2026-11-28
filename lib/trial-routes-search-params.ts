import { createLoader, parseAsStringLiteral } from "nuqs/server";
import type { TrialRouteCategory } from "@/types/trial-routes";

// The trial flight filter tabs; each maps to
// `Pages.TrialFlights.filters.<category>`.
export const trialRouteCategories = [
  "desert",
  "mountain",
  "city",
  "sunrise",
  "night",
] as const satisfies readonly TrialRouteCategory[];

// ?category=desert, sent on to the API. No param, or an unknown value, means
// all routes. Shared by the trial flights page (server) and FlightsBrowser.
export const trialRoutesSearchParams = {
  category: parseAsStringLiteral(trialRouteCategories),
};

export const loadTrialRoutesSearchParams = createLoader(
  trialRoutesSearchParams,
);
