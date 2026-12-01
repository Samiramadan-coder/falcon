import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

// ?date=2026-12-24&time=09:00&passengers=2&pilot=self_fly on a booking flow's
// details step (/booking/[slug]/details, /trial-flights/[slug]/book/details),
// set by the home page's quick booking bar. Each one only fills in the form,
// and a shared or saved link can carry anything: BookingStepPage drops
// Self-Fly for a user who may not fly it, BookingForm drops values the
// aircraft can't take and a date the calendar doesn't offer, and the time is
// cleared if that slot isn't available.
export const bookingSearchParams = {
  date: parseAsString,
  time: parseAsString,
  passengers: parseAsInteger,
  pilot: parseAsStringLiteral(["with_pilot", "self_fly"] as const),
};

export const loadBookingSearchParams = createLoader(bookingSearchParams);
export const serializeBookingSearchParams =
  createSerializer(bookingSearchParams);

export type BookingPrefill = {
  date?: string;
  time?: string;
  passengers?: number;
  pilot?: "with_pilot" | "self_fly";
};

// The well-formed values only.
export function toBookingPrefill(
  params: Awaited<ReturnType<typeof loadBookingSearchParams>>,
): BookingPrefill {
  const date =
    params.date && DATE_PATTERN.test(params.date) ? params.date : undefined;
  return {
    date,
    // A time means nothing without its day.
    time:
      date && params.time && TIME_PATTERN.test(params.time)
        ? params.time
        : undefined,
    passengers:
      params.passengers && params.passengers > 0
        ? params.passengers
        : undefined,
    pilot: params.pilot ?? undefined,
  };
}
