import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { formatAmount } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import type { Aircraft } from "@/types/fleet";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Plane } from "lucide-react";
import { aircraftHref } from "@/constants/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";

const tagClassName =
  "h-auto border-border bg-foreground/5 px-3 py-1 text-[13px] font-normal text-foreground-2";

export default async function AircraftCard({
  aircraft,
  eager = false,
}: {
  aircraft: Aircraft;
  // Load the cover right away; for cards in the first row, above the fold.
  eager?: boolean;
}) {
  const [t, locale, { isFeatureOn }] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    getFeatures(),
  ]);
  const selfFly = aircraft.self_fly_allowed && isFeatureOn("selfFly");
  const seats = Math.max(
    aircraft.seats_with_pilot,
    selfFly ? aircraft.seats_self_fly : 0,
  );
  // The cover is the image with the lowest sort_order.
  const cover = aircraft.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  )[0];

  return (
    <Link href={aircraftHref(aircraft.slug)} className="group block h-full">
      <Card className="h-full gap-3 rounded-[26px] pt-0 ring-border transition-shadow [--card-spacing:--spacing(5)] group-hover:ring-foreground/30 sm:[--card-spacing:--spacing(6)]">
        <div className="relative flex h-55 items-center justify-center bg-foreground/5">
          {cover ? (
            <>
              <Image
                src={cover.url}
                alt=""
                fill
                loading={eager ? "eager" : "lazy"}
                sizes="(min-width: 1280px) 33vw, (min-width: 600px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-card"
              />
            </>
          ) : (
            <Plane
              className="size-14 text-foreground-2/30"
              strokeWidth={1}
              aria-hidden="true"
            />
          )}
          <Badge
            variant="outline"
            className="absolute inset-s-4 top-4 h-auto border-primary/40 bg-background/70 px-3.5 py-1.5 text-[13px] font-semibold text-primary backdrop-blur-sm"
          >
            {t(`Pages.Fleet.filters.${aircraft.category}`)}
          </Badge>
          {selfFly && (
            <Badge className="absolute inset-e-4 top-4 h-auto px-3.5 py-1.5 text-[13px] font-semibold">
              {t("Pages.Fleet.selfFly")}
            </Badge>
          )}
        </div>

        <CardHeader className="mt-2 flex-1 gap-3">
          <CardTitle>
            <h2 className="font-big-shoulders text-[26px] font-extrabold leading-tight">
              {aircraft.name[locale]}
            </h2>
          </CardTitle>
          <CardDescription className="line-clamp-3 text-[15px] leading-relaxed text-foreground-2">
            {aircraft.description[locale]}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Badge variant="outline" className={tagClassName}>
                {t("Pages.Fleet.seats", { count: seats })}
              </Badge>
            </li>
            <li>
              <Badge variant="outline" dir="ltr" className={tagClassName}>
                {t("Pages.Fleet.speed", { speed: aircraft.cruise_speed_kmh })}
              </Badge>
            </li>
          </ul>
        </CardContent>

        <CardFooter className="mt-2 justify-between gap-3 border-border bg-transparent pt-4">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-big-shoulders text-[26px] font-extrabold">
                {/* The API sends fils. */}
                {formatAmount(aircraft.hourly_price.amount / 100)}
              </span>
              <span className="text-[14px] text-foreground-2/80">
                {t("Pages.Fleet.perHour")}
              </span>
            </p>
            <p className="text-[13px] text-foreground-2/80">
              {t("Pages.Fleet.beforeVat")}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[15px] font-semibold text-primary">
            {t("Pages.Fleet.viewBook")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
