"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  AircraftAvailability,
  AircraftAvailabilityResponse,
  TrialRouteAvailability,
  TrialRouteAvailabilityResponse,
} from "@/types/availability";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// The departure slots for one aircraft on one day (UAE date), for a flight
// of `hours`. Public, but never cached: slots fill up and go past.
export async function getAircraftAvailability(
  slug: string,
  date: string,
  hours: number,
): Promise<ActionResult<AircraftAvailability>> {
  return runAction(async () => {
    if (!DATE_PATTERN.test(date) || !Number.isInteger(hours) || hours < 1) {
      throw new Error("Invalid availability request");
    }

    const { data } = await api.get<AircraftAvailabilityResponse>(
      `/v1/availability/aircraft/${encodeURIComponent(slug)}`,
      { query: { date, hours }, auth: false, cache: "no-store" },
    );
    return data;
  });
}

// A trial route's departures and seats left, day by day (UAE dates). Leave
// out `from` to start today and `to` for 14 days; the API takes at most 31.
// Public, but never cached: seats sell and departures go past.
export async function getTrialRouteAvailability(
  slug: string,
  range: { from?: string; to?: string } = {},
): Promise<ActionResult<TrialRouteAvailability>> {
  return runAction(async () => {
    const { from, to } = range;
    if (
      (from !== undefined && !DATE_PATTERN.test(from)) ||
      (to !== undefined && !DATE_PATTERN.test(to))
    ) {
      throw new Error("Invalid availability request");
    }

    const { data } = await api.get<TrialRouteAvailabilityResponse>(
      `/v1/availability/trial-routes/${encodeURIComponent(slug)}`,
      { query: { from, to }, auth: false, cache: "no-store" },
    );
    return data;
  });
}
