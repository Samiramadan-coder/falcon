import type { useFormatter } from "next-intl";
import type { BusinessSettings } from "@/types/business-settings";

type Formatter = ReturnType<typeof useFormatter>;

// Dates are built and formatted in UTC so the server's and the visitor's
// time zones can't shift a weekday or an "HH:mm".
const UTC = "UTC";

// Node's and the browser's ICU disagree on the spaces inside formatted times
// (U+202F before "AM", U+2009 around the range dash, sometimes U+00A0), so a
// client component would render text that differs from the server HTML and
// fail hydration. Plain spaces read the same and match on both sides.
const plainSpaces = (text: string) =>
  text.replace(/[   ]/g, " ");

// 2023-01-01 was a Sunday, so getDay() n falls on January n + 1.
const weekdayDate = (day: number) => new Date(Date.UTC(2023, 0, day + 1));

function timeDate(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(Date.UTC(2023, 0, 1, hours || 0, minutes || 0));
}

// The open days as getDay() numbers (0 is Sunday), starting from the first
// day after a closed one, so a week closed on Fridays reads Sat → Thu.
function orderedOpenDays(operatingDays: number[]) {
  const open = new Set(operatingDays.map((day) => day % 7));
  const start = [0, 1, 2, 3, 4, 5, 6].find(
    (day) => open.has(day) && !open.has((day + 6) % 7),
  );
  if (start === undefined) return { days: [...open].sort(), contiguous: true };

  const days = Array.from({ length: 7 }, (_, i) => (start + i) % 7).filter(
    (day) => open.has(day),
  );
  // One run of days in a row, or several with closed days between them.
  const runs = days.filter((day) => !open.has((day + 6) % 7)).length;
  return { days, contiguous: runs === 1 };
}

// The club's opening days and hours from the dashboard, in the visitor's
// language: "Sat – Thu", "6:00 AM – 7:00 PM". `days` is null when it opens
// every day of the week, so the caller can say so in its own words.
export function formatOpeningHours(
  hours: BusinessSettings["hours"],
  format: Formatter,
) {
  const { days, contiguous } = orderedOpenDays(hours.operating_days);
  const weekday = (day: number) =>
    format.dateTime(weekdayDate(day), { weekday: "short", timeZone: UTC });

  let dayText: string | null = null;
  if (days.length > 0 && days.length < 7) {
    // Joined by hand: Sat → Thu wraps past the week's end, which
    // dateTimeRange can't express.
    dayText =
      contiguous && days.length > 2
        ? `${weekday(days[0])} – ${weekday(days.at(-1)!)}`
        : format.list(days.map(weekday));
  }

  const timeText = format.dateTimeRange(
    timeDate(hours.open_time),
    timeDate(hours.close_time),
    {
      hour: "numeric",
      minute: "2-digit",
      timeZone: UTC,
      numberingSystem: "latn",
    },
  );

  return {
    days: dayText && plainSpaces(dayText),
    hours: plainSpaces(timeText),
  };
}

// The opening hours as rows for a timetable, open days first, then the
// closed ones: { days: ["Saturday", "Thursday"], time: ["06:00", "19:00"] },
// { days: ["Friday"], time: null }. A pair is a range for the caller to
// join in its own words ("{from} to {to}"); a longer list is already joined.
// Weekly closures only: closed_dates are one-off and not shown here.
export function openingHoursRows(
  hours: BusinessSettings["hours"],
  format: Formatter,
) {
  const { days, contiguous } = orderedOpenDays(hours.operating_days);
  const open = new Set(days);
  const weekday = (day: number) =>
    format.dateTime(weekdayDate(day), { weekday: "long", timeZone: UTC });
  const time = (value: string) =>
    plainSpaces(
      format.dateTime(timeDate(value), {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: UTC,
        numberingSystem: "latn",
      }),
    );

  type Row = { days: string[] | null; time: [string, string] | null };
  const rows: Row[] = [];

  if (days.length > 0) {
    // null days: open every day of the week.
    let openDays: string[] | null = null;
    if (days.length < 7) {
      openDays =
        contiguous && days.length > 2
          ? [weekday(days[0]), weekday(days.at(-1)!)]
          : [format.list(days.map(weekday))];
    }
    rows.push({
      days: openDays,
      time: [time(hours.open_time), time(hours.close_time)],
    });
  }

  // Closed days in week order, starting after the last open day.
  const start = days.length > 0 ? (days.at(-1)! + 1) % 7 : 6;
  const closed = Array.from({ length: 7 }, (_, i) => (start + i) % 7).filter(
    (day) => !open.has(day),
  );
  if (closed.length > 0) {
    rows.push({ days: [format.list(closed.map(weekday))], time: null });
  }

  return rows;
}
