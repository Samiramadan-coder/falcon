import Image from "next/image";
import { cn, formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { ClubEvent } from "@/types/events";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { EVENT_TIME_ZONE, eventHref } from "@/constants/events";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

export default async function EventCard({
  event,
  eager = false,
}: {
  event: ClubEvent;
  // Load the cover right away; for the first card, above the fold.
  eager?: boolean;
}) {
  const t = await getTranslations();
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const soldOut = event.spots_left <= 0;
  const name = event.name[locale];
  // The cover is the image with the lowest sort_order.
  const cover = event.images.toSorted((a, b) => a.sort_order - b.sort_order)[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative h-55 shrink-0">
        {cover ? (
          <Image
            src={cover.url}
            alt={name}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1100px) 1060px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/5">
            <CalendarDays
              className="size-14 text-foreground-2/30"
              strokeWidth={1}
              aria-hidden="true"
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background/85"
        />
        <p className="absolute inset-s-4 top-4 rounded-2xl border border-primary/40 bg-background/75 px-3 py-1.5 text-[14px] text-primary">
          {format.dateTime(new Date(event.starts_at), {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: EVENT_TIME_ZONE,
          })}
        </p>
      </div>

      <div className="flex flex-col gap-3.5 p-6">
        <div>
          <h3 className="font-big-shoulders text-[20px] font-extrabold">
            <Link href={eventHref(event.slug)} className="hover:text-primary">
              {name}
            </Link>
          </h3>
          <div className="mt-2 flex flex-wrap gap-4 text-[14px] text-foreground-2">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {format.dateTimeRange(
                new Date(event.starts_at),
                new Date(event.ends_at),
                {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: EVENT_TIME_ZONE,
                },
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {event.location[locale]}
            </span>
          </div>
        </div>

        <p className="text-[14px] font-light leading-relaxed text-foreground-2">
          {event.description[locale]}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-border pt-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-[14px] text-primary">
              {soldOut
                ? t("Pages.Events.noSpots")
                : t("Pages.Events.spotsRemaining", {
                    count: event.spots_left,
                  })}
            </span>
            <span className="font-big-shoulders text-[17px] font-extrabold">
              {event.is_free
                ? t("Pages.Events.free")
                : // The API sends fils.
                  t("Pages.Events.price", {
                    amount: formatAmount(event.price.amount / 100),
                  })}
            </span>
          </div>

          <Link
            href={eventHref(event.slug)}
            aria-disabled={soldOut || undefined}
            className={cn(
              "flex min-w-40 items-center justify-center rounded-2xl bg-primary px-6.5 py-3 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110",
              soldOut && "pointer-events-none opacity-50",
            )}
          >
            {soldOut ? t("Pages.Events.soldOut") : t("Pages.Events.viewJoin")}
          </Link>
        </div>
      </div>
    </article>
  );
}
