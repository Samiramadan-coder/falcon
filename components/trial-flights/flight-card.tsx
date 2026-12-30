import Image from "next/image";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ArrowRight, Clock, Plane } from "lucide-react";
import { scenicFlightHref } from "@/constants/flights";
import type { TrialRoute } from "@/types/trial-routes";
import { getLocale, getTranslations } from "next-intl/server";

const pillClassName =
  "inline-flex items-center gap-1.5 rounded-full border border-border bg-background/75 px-3.5 py-1.5 backdrop-blur-sm";

// The whole card is one link to the route's booking page.
export default async function FlightCard({
  route,
  eager = false,
}: {
  route: TrialRoute;
  // Load the cover right away; for cards in the first row, above the fold.
  eager?: boolean;
}) {
  const t = await getTranslations("Pages.TrialFlights");
  const locale = (await getLocale()) as Locale;
  // The cover is the image with the lowest sort_order.
  const cover = route.images.toSorted((a, b) => a.sort_order - b.sort_order)[0];
  const days = new Set(route.operating_days).size;

  return (
    <Link
      href={scenicFlightHref(route.slug)}
      className="group relative block h-85 overflow-hidden rounded-[26px] border border-border bg-card transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-foreground/30 motion-reduce:hover:translate-y-0"
    >
      {cover ? (
        <Image
          src={cover.url}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1280px) 33vw, (min-width: 600px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-x-0 top-0 flex h-1/2 items-center justify-center bg-foreground/5">
          <Plane
            className="size-14 text-foreground-2/30"
            strokeWidth={1}
            aria-hidden="true"
          />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-30% to-background/95"
      />

      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2 text-[14px] font-semibold">
        <span className={pillClassName}>
          <Clock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          {t("duration", { minutes: route.duration_minutes })}
        </span>
        <span className={pillClassName}>
          {days >= 7 ? t("availableDaily") : t("daysAWeek", { count: days })}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5">
        <h2 className="font-big-shoulders text-[26px] font-extrabold leading-tight">
          {route.name[locale]}
        </h2>
        <p className="line-clamp-2 text-[15px] leading-relaxed text-foreground-2">
          {route.description[locale]}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <p className="flex items-baseline gap-1.5">
            <span className="font-big-shoulders text-[24px] font-extrabold">
              {/* The API sends fils. */}
              {t("price", {
                amount: formatAmount(route.seat_price.amount / 100),
              })}
            </span>
            <span className="text-[14px] text-foreground-2/80">
              {t("perSeat")}
            </span>
          </p>
          <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-[filter] group-hover:brightness-110">
            {t("book")}
            <ArrowRight
              className="size-4 rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
