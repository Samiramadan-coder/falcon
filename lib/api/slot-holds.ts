"use server";

import { api } from "./client";
import { NotFoundError, runAction, type ActionResult } from "./errors";
import type { SlotHold, SlotHoldResponse } from "@/types/bookings";

export type SlotHoldInput = {
  // Y-m-d, UAE date.
  date: string;
  // "HH:mm", a slot start or a trial departure.
  time: string;
} & (
  | { type: "aircraft"; aircraftId: number; hours: number; withPilot: boolean }
  | { type: "trial_route"; trialRouteId: number; seats: number }
);

// Holds an aircraft slot, or seats on a trial departure, for the signed-in
// user while they pay (POST /v1/slot-holds, members only). POST /v1/bookings
// takes its id.
export async function createSlotHold(
  input: SlotHoldInput,
): Promise<ActionResult<SlotHold>> {
  return runAction(async () => {
    const { data } = await api.post<SlotHoldResponse>("/v1/slot-holds", {
      date: input.date,
      time: input.time,
      ...(input.type === "aircraft"
        ? {
            type: "aircraft",
            aircraft_id: input.aircraftId,
            hours: input.hours,
            with_pilot: input.withPilot,
          }
        : {
            type: "trial_route",
            trial_route_id: input.trialRouteId,
            seats: input.seats,
          }),
    });
    return data.hold;
  });
}

// The signed-in user's hold (GET /v1/slot-holds/{id}), or null once it is
// gone (released, used, or never theirs).
export async function getSlotHold(
  id: number,
): Promise<ActionResult<SlotHold | null>> {
  return runAction(async () => {
    try {
      const { data } = await api.get<SlotHoldResponse>(`/v1/slot-holds/${id}`);
      return data.hold;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  });
}

// Gives the slot back (DELETE /v1/slot-holds/{id}) when the user leaves the
// booking without paying.
export async function releaseSlotHold(id: number): Promise<ActionResult> {
  return runAction(async () => {
    await api.delete(`/v1/slot-holds/${id}`);
  });
}
