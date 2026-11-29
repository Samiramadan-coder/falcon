// Step 1 of booking an aircraft. Until EFA-33 brings an availability API,
// the days and departure times below stand in for it; replace them with the
// API's slots (and their fully booked / weather states) then.

// The club is closed on Fridays (getDay(): 0 is Sunday, 5 is Friday).
export const CLOSED_WEEKDAYS: readonly number[] = [5];

// How many months ahead the calendar opens, counting the current one.
export const BOOKING_MONTHS_AHEAD = 3;

// Departure times, "HH:mm" on the club's clock, by part of the day.
export const BOOKING_TIME_SLOTS = {
  morning: ["07:00", "08:30", "10:00", "11:30"],
  afternoon: ["14:00", "15:30"],
  evening: ["17:00"],
} as const;

export type DayPart = keyof typeof BOOKING_TIME_SLOTS;

export const NOTES_MAX = 500;

export const aircraftBookingDetailsHref = (slug: string) =>
  `/booking/${slug}/details`;
