import type { Locale } from "@/i18n/routing";
import type { TrialRouteDetail } from "@/types/trial-routes";
import { getLocale, getTranslations } from "next-intl/server";
import { CalendarDays, Clock, Plane, Timer, Users } from "lucide-react";
import DetailStats, {
  type DetailStat,
} from "@/components/reusable/detail/detail-stats";

// 2024-01-01 was a Monday, so ISO weekday n falls on January n.
const weekdayName = (day: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, day)),
  );

// The grid of tiles: duration, seats, aircraft, departures and flying days.
export default async function RouteStats({
  route,
}: {
  route: TrialRouteDetail;
}) {
  const t = await getTranslations("Pages.TrialFlights");
  const locale = (await getLocale()) as Locale;
  const list = (items: string[]) =>
    new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(
      items,
    );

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
            route.operating_days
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
    ...(route.departure_times.length > 0
      ? [
          {
            icon: Timer,
            label: t("detail.departures"),
            value: list(route.departure_times),
          },
        ]
      : []),
    { icon: CalendarDays, label: t("detail.days"), value: days },
  ];

  return <DetailStats stats={stats} />;
}
