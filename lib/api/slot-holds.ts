"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type { SlotHold, SlotHoldResponse } from "@/types/bookings";

export type AircraftSlotHoldInput = {
  aircraftId: number;
  // Y-m-d, UAE date.
  date: string;
  // "HH:mm", from the availability slots.
  time: string;
  hours: number;
  withPilot: boolean;
};

// Holds an aircraft slot for the signed-in user while they pay
// (POST /v1/slot-holds, members only). POST /v1/bookings takes its id.
export async function createAircraftSlotHold(
  input: AircraftSlotHoldInput,
): Promise<ActionResult<SlotHold>> {
  return runAction(async () => {
    const { data } = await api.post<SlotHoldResponse>("/v1/slot-holds", {
      type: "aircraft",
      aircraft_id: input.aircraftId,
      date: input.date,
      time: input.time,
      hours: input.hours,
      with_pilot: input.withPilot,
    });
    return data.hold;
  });
}
