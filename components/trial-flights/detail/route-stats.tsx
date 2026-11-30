import type { Locale } from "@/i18n/routing";
import { EVENT_TIME_ZONE } from "@/constants/events";
import type { TrialRouteDetail } from "@/types/trial-routes";
import type { TrialRouteDeparture } from "@/types/availability";
import { getLocale, getTranslations } from "next-intl/server";
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  Plane,
  Timer,
  Users,
} from "lucide-react";
import DetailStats, {
  type DetailStat,
} from "@/components/reusable/detail/detail-stats";

// 2024-01-01 was a Monday, so ISO weekday n falls on January n.
const weekdayName = (day: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, day)),
  );

// An "HH:mm" on the club's clock (Asia/Dubai), e.g. "6:30 AM". Built and
// formatted in UTC so neither the server's nor the visitor's zone shifts it.
const departureTime = (time: string, locale: Locale) => {
  const [hours, minutes] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    numberingSystem: "latn",
  }).format(new Date(Date.UTC(2024, 0, 1, hours || 0, minutes || 0)));
};

// A departure's start on the club's clock, e.g. "Mon, 30 Nov, 6:00 AM".
// starts_at carries the +04:00 offset, so this is the same for every visitor.
export const departureStart = (
  departure: TrialRouteDeparture,
  locale: Locale,
  withTime = true,
) =>
  new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
    timeZone: EVENT_TIME_ZONE,
    numberingSystem: "latn",
  }).format(new Date(departure.starts_at));

// The grid of tiles: duration, seats, aircraft, the next departure with its
// seats left, departure times and flying days.
export default async function RouteStats({
  route,
  next,
}: {
  route: TrialRouteDetail;
  // The next bookable departure; left out when availability couldn't load or
  // there is none in the window (the hero badge says so).
  next?: TrialRouteDeparture | null;
}) {
  const t = await getTranslations("Pages.TrialFlights");
  const locale = (await getLocale()) as Locale;
  const list = (items: string[]) =>
    new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(
      items,
    );

  // "HH:mm" sorts correctly as text; duplicates are dropped.
  const departures = [...new Set(route.departure_times)]
    .toSorted()
    .map((time) => departureTime(time, locale));

  const flies = new Set(route.operating_days);
  const off = [1, 2, 3, 4, 5, 6, 7].filter((day) => !flies.has(day));
  // Name the days off when there are few of them, otherwise the days flown.
  const days =
    off.length === 0
      ? t("detail.everyDay")
      : off.length <= 2
        ? t("detail.exceptDays", {
            days: list(off.map((day) => weekdayName(day, locale))),
          })
        : list(
            [...flies]
              .toSorted((a, b) => a - b)
              .map((day) => weekdayName(day, locale)),
          );

  const stats: DetailStat[] = [
    {
      icon: Clock,
      label: t("detail.duration"),
      value: t("duration", { minutes: route.duration_minutes }),
    },
    { icon: Users, label: t("detail.seats"), value: String(route.seats) },
    {
      icon: Plane,
      label: t("detail.aircraft"),
      value: route.aircraft.name[locale],
    },
    ...(next
      ? [
          {
            icon: CalendarCheck,
            label: t("detail.nextDeparture"),
            value: t("detail.nextDepartureValue", {
              when: departureStart(next, locale),
              count: next.seats_left,
            }),
          },
        ]
      : []),
    ...(departures.length > 0
      ? [
          {
            icon: Timer,
            label: t("detail.departures"),
            value: t("detail.departureTimes", { times: list(departures) }),
          },
        ]
      : []),
    { icon: CalendarDays, label: t("detail.days"), value: days },
  ];

  return <DetailStats stats={stats} />;
}
