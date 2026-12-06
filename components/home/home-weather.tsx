import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { getWeatherNow, getWeatherSlots } from "@/lib/weather";
import type { HomeSectionContent } from "@/lib/home-sections";
import type { WeatherHour, WeatherStatus } from "@/types/weather";

// An hour on the strip: a status for the hour, or closed once it has ended.
type SlotState = WeatherStatus | "past";

const rank: Record<WeatherStatus, number> = {
  good: 0,
  caution: 1,
  no_flying: 2,
};

// The best of several statuses: the airfield is open while any aircraft
// category can fly.
const best = (statuses: WeatherStatus[]): WeatherStatus =>
  statuses.reduce<WeatherStatus>(
    (acc, status) => (rank[status] < rank[acc] ? status : acc),
    "no_flying",
  );

const compass = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;

// 313° → "nw", for the wind's "from" direction.
const compassPoint = (degrees: number) =>
  compass[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];

const slotClass: Record<SlotState, string> = {
  good: "bg-success/55",
  caution: "bg-primary/50",
  no_flying: "bg-card-2",
  past: "bg-card-2",
};

const statusTextClass: Record<WeatherStatus, string> = {
  good: "text-success",
  caution: "text-primary",
  no_flying: "text-danger",
};

const dotClass: Record<WeatherStatus, string> = {
  good: "bg-success",
  caution: "bg-primary",
  no_flying: "bg-danger",
};

// Conditions at the airfield now, today's opening hours rated for flying,
// and the status for each aircraft category. Drops out entirely while the
// weather provider is down.
export default async function HomeWeather({
  section,
  recheckHours,
}: {
  section?: HomeSectionContent;
  recheckHours: number[];
}) {
  const [t, locale, now] = await Promise.all([
    getTranslations(),
    getLocale(),
    getWeatherNow(),
  ]);
  if (!now) return null;

  const categories = now.aircraft_types.map((type) => type.category);
  const slotsByCategory = await Promise.all(categories.map(getWeatherSlots));

  // Each hour gets the best status across categories. Every category shares
  // the opening hours, so the first one that loaded gives the hours.
  const hours: WeatherHour[] =
    slotsByCategory.find((slots) => slots)?.hours ?? [];
  // Hours that ended before the current reading are over.
  const nowMs = new Date(now.current.starts_at).getTime();
  const strip = hours.map((hour) => {
    const statuses = slotsByCategory.flatMap((slots) => {
      const match = slots?.hours.find((h) => h.starts_at === hour.starts_at);
      return match ? [match.status] : [];
    });
    const state: SlotState =
      new Date(hour.ends_at).getTime() <= nowMs ? "past" : best(statuses);
    return { hour, state };
  });

  const { current } = now;
  const overall = best(now.aircraft_types.map((type) => type.status));
  const recheck = new Intl.ListFormat(locale, {
    type: "conjunction",
  }).format(recheckHours.map((h) => t("Pages.Home.weather.hours", { h })));

  const stateLabel = (state: SlotState) =>
    t(`Pages.Home.weather.slotStatus.${state}`);

  return (
    <motion.section
      {...fadeUp()}
      id="weather"
      aria-labelledby="weather-title"
      className="grid scroll-mt-24 gap-8 rounded-[28px] border border-border bg-card p-6 md:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.75fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12"
    >
      {/* Now */}
      <div className="flex flex-col gap-2">
        <h2 id="weather-title" className="text-[15px] text-muted">
          {section?.title ?? t("Pages.Home.weather.title")}
        </h2>
        <p
          dir="ltr"
          className="text-start font-big-shoulders text-[72px] font-extrabold leading-[0.9] text-foreground rtl:text-end"
        >
          {Math.round(current.temperature_c)}°
        </p>
        <p className="text-[15px] text-muted">
          {t("Pages.Home.weather.wind", {
            direction: t(
              `Pages.Home.weather.compass.${compassPoint(current.wind_direction_deg)}`,
            ),
            speed: Math.round(current.wind_kt),
            visibility: Math.round(current.visibility_km),
          })}
        </p>
        <p
          className={cn(
            "mt-3 flex items-center gap-2.5 text-[15px] font-semibold",
            statusTextClass[overall],
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-2 rounded-full", dotClass[overall])}
          />
          {t(`Pages.Home.weather.overall.${overall}`)}
        </p>
      </div>

      {/* Today's hours */}
      {strip.length > 0 && (
        <div className="flex min-w-0 flex-col gap-4">
          <h3 className="text-[15px] text-foreground-2">
            {t("Pages.Home.weather.slotsTitle", { hours: recheck })}
          </h3>
          <ol className="flex gap-1.5">
            {strip.map(({ hour, state }) => (
              <li
                key={hour.starts_at}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
                title={`${hour.time} · ${stateLabel(state)}`}
              >
                <span dir="ltr" className="text-[13px] tabular-nums text-muted">
                  {hour.time.slice(0, 2)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn("h-11 w-full rounded-full", slotClass[state])}
                />
                <span className="sr-only">{stateLabel(state)}</span>
              </li>
            ))}
          </ol>
          <p className="text-[13px] text-muted">
            {t.rich("Pages.Home.weather.legend", {
              good: (chunks) => <span className="text-success">{chunks}</span>,
              caution: (chunks) => (
                <span className="text-primary">{chunks}</span>
              ),
            })}
          </p>
        </div>
      )}

      {/* Per aircraft category */}
      <ul className="flex flex-col divide-y divide-border">
        {now.aircraft_types.map(({ category, status }) => (
          <li
            key={category}
            className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            <span className="text-[15px] text-foreground">
              {t(`Pages.Home.weather.categories.${category}`)}
            </span>
            <span
              className={cn(
                "text-[15px] font-semibold",
                statusTextClass[status],
              )}
            >
              {t(`Pages.Home.weather.categoryStatus.${status}`)}
            </span>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
