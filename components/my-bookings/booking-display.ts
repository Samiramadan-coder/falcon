import type { Locale } from "@/i18n/routing";
import type { Booking } from "@/types/bookings";

// What was booked: the trial route, else the aircraft. Null for other types.
export function bookedName(booking: Booking, locale: Locale) {
  return (booking.trial_route ?? booking.aircraft)?.name[locale] ?? null;
}

// How long the flight is, in minutes, from its start and end. For a trial
// flight, which has no hours.
export function bookedMinutes(booking: Booking) {
  return Math.round(
    (Date.parse(booking.ends_at) - Date.parse(booking.starts_at)) / 60_000,
  );
}
