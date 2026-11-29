import type { Translated } from "@/types/fleet";

// Seen so far: available, past, outside_hours. Booked and weather states
// aren't confirmed yet, so anything other than "available" is shown as off.
export type SlotStatus = "available" | "past" | "outside_hours" | (string & {});

export type AvailabilitySlot = {
  // "HH:mm" on the club's clock (UAE).
  time: string;
  // ISO 8601 with the +04:00 offset.
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  // Always null so far; tighten this once the API sends real values.
  weather: unknown;
};

// GET /v1/availability/aircraft/{key}?date=Y-m-d&hours=N, where key is the
// aircraft's id or slug. One day per call.
export type AircraftAvailability = {
  aircraft: {
    id: number;
    slug: string;
    name: Translated;
    status: string;
  };
  hours_range: { min: number; max: number };
  // Y-m-d, UAE date.
  date: string;
  status: "open" | "closed";
  // Seen so far: closed_day, beyond_booking_window.
  closed_reason: string | null;
  open_time: string;
  close_time: string;
  hours: number;
  slots: AvailabilitySlot[];
};

export type AircraftAvailabilityResponse = {
  success: boolean;
  message: string;
  data: AircraftAvailability;
};
