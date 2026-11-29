// Step 1 of booking an aircraft. Open days and the booking window come from
// the dashboard (BusinessSettings.hours / .booking). Until EFA-33 brings an
// availability API, the departure times below stand in for it; replace them
// with the API's slots (and their fully booked / weather states) then.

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
