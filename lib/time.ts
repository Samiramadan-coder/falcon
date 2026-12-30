import type { useFormatter } from "next-intl";
import { EVENT_TIME_ZONE } from "@/constants/events";

// Every time on the site is on the 24-hour clock ("17:00", never "5:00 PM"),
// in Latin digits in both languages, the same as the raw "HH:mm" the booking
// steps print. Spread it into any dateTime / dateTimeRange call that shows
// the time, with the time zone that call needs.
export const TIME_24 = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  numberingSystem: "latn",
} as const;

// A calendar day, YYYY-MM-DD.
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type Formatter = ReturnType<typeof useFormatter>;
type DateOptions = Pick<
  Intl.DateTimeFormatOptions,
  "weekday" | "day" | "month" | "year"
>;

const SHORT_DATE = { day: "numeric", month: "short", year: "numeric" } as const;

// A calendar day (YYYY-MM-DD), e.g. "14 Dec 2026". Read and shown in UTC, so
// it's the same day whatever the time zone of the browser or the server. A
// full timestamp shows its day on the club's clock. No dateStyle "medium": in
// Arabic it prints numbers only ("20/12/2026"), the default names the month.
export const formatDate = (
  format: Formatter,
  value: string,
  options: DateOptions | { dateStyle: "long" } = SHORT_DATE,
) =>
  value.length === 10
    ? format.dateTime(new Date(`${value}T00:00:00Z`), {
        ...options,
        timeZone: "UTC",
      })
    : format.dateTime(new Date(value), {
        ...options,
        timeZone: EVENT_TIME_ZONE,
      });

// A moment from the API, on the club's clock, e.g. "14 Dec 2026, 17:00".
// `options` adds to it (a weekday, say).
export const formatDateTime = (
  format: Formatter,
  iso: string,
  options?: DateOptions,
) =>
  format.dateTime(new Date(iso), {
    ...SHORT_DATE,
    ...TIME_24,
    timeZone: EVENT_TIME_ZONE,
    ...options,
  });
