"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  AircraftAvailability,
  AircraftAvailabilityResponse,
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
