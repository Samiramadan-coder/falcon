import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { getWeatherNow } from "@/lib/weather";
import {
  best,
  compassPoint,
  dotClass,
  statusTextClass,
} from "@/lib/weather-status";

// One line of the airfield's conditions for the hero, from the same reading
// as the weather section. Drops out while the weather provider is down.
export default async function HeroWeather() {
  const [t, now] = await Promise.all([getTranslations(), getWeatherNow()]);
  if (!now) return null;

  const { current } = now;
  const overall = best(now.aircraft_types.map((type) => type.status));

  return (
    <p className="flex items-center gap-2 text-[14px] leading-snug text-foreground-2/80 md:justify-end">
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", dotClass[overall])}
      />
      <span>
        {t("Pages.Home.hero.weather", {
          temp: Math.round(current.temperature_c),
          direction: t(
            `Pages.Home.weather.compass.${compassPoint(current.wind_direction_deg)}`,
          ),
          speed: Math.round(current.wind_kt),
        })}
        {" · "}
        <span className={cn("font-semibold", statusTextClass[overall])}>
          {t(`Pages.Home.weather.overall.${overall}`)}
        </span>
      </span>
    </p>
  );
}
