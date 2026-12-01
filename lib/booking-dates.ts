import type { BusinessSettings } from "@/types/business-settings";
import { closedWeekdays } from "@/lib/business-settings-shared";

// The days a booking can be made on, shared by the booking calendar and the
// form's prefill (a shared or saved link can carry any date). Dates are
// YYYY-MM-DD on the local calendar.

const pad = (value: number) => String(value).padStart(2, "0");

export const isoDate = (year: number, month: number, day: number) =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

// YYYY-MM-DD plus a number of days.
export function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(year, month - 1, day + days);
  return isoDate(next.getFullYear(), next.getMonth(), next.getDate());
}

// The last day of the booking window.
export function lastBookableDate(today: string, settings: BusinessSettings) {
  return addDays(today, settings.booking.max_days_ahead);
}

// A closed weekday or one of the dashboard's closed dates.
export function isClosedDate(date: string, settings: BusinessSettings) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  return (
    closedWeekdays(settings).includes(weekday) ||
    settings.hours.closed_dates.includes(date)
  );
}

// A real day (not 2027-02-31), open, not past and within the booking window.
// The minimum notice is left to the time slots, which leave out the times
// too soon to book.
export function isBookableDate(
  date: string,
  today: string,
  settings: BusinessSettings,
) {
  return (
    addDays(date, 0) === date &&
    date >= today &&
    date <= lastBookableDate(today, settings) &&
    !isClosedDate(date, settings)
  );
}
