import Image from "next/image";
import { cn, formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { ClubEvent } from "@/types/events";
import type { EventStatus } from "@/lib/event-status";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { EVENT_TIME_ZONE, eventHref } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

const buttonClassName =
  "flex min-w-40 items-center justify-center rounded-2xl px-6.5 py-3 text-[14px] font-semibold transition-colors";

// One event in the list, the same card in every tab. An ended event keeps
// the layout but says so: a "Completed" (or "Sold out") badge beside the
// date, a dimmed cover, "Event ended" in place of the spots left, and a
// plain link to its page in place of the join button.
export default async function EventCard({
  event,
  status,
  eager = false,
}: {
  event: ClubEvent;
  status: EventStatus;
  // Load the cover right away; for the first card, above the fold.
  eager?: boolean;
}) {
  const t = await getTranslations("Pages.Events");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const ended = status === "ended";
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
            className={cn("object-cover", ended && "opacity-75")}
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
        <div className="absolute inset-s-4 top-4 flex flex-wrap gap-2">
          <p className="rounded-2xl border border-primary/40 bg-background/75 px-3 py-1.5 text-[14px] text-primary">
            {format.dateTime(new Date(event.starts_at), {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: EVENT_TIME_ZONE,
            })}
          </p>
          {ended && (
            <span
              className={cn(
                "rounded-2xl border px-3 py-1.5 text-[14px] backdrop-blur-sm",
                soldOut
                  ? "border-destructive/50 bg-destructive/18 text-destructive"
                  : "border-foreground-2/40 bg-background/75 text-foreground-2",
              )}
            >
              {t(`badges.${soldOut ? "soldOut" : "completed"}`)}
            </span>
          )}
        </div>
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
                  ...TIME_24,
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
            <span
              className={cn(
                "text-[14px]",
                ended ? "text-foreground-2" : "text-primary",
              )}
            >
              {ended
                ? t("status.ended")
                : soldOut
                  ? t("noSpots")
                  : t("spotsRemaining", { count: event.spots_left })}
            </span>
            <span className="font-big-shoulders text-[17px] font-extrabold">
              {event.is_free
                ? t("free")
                : // The API sends fils.
                  t("price", {
                    amount: formatAmount(event.price.amount / 100),
                  })}
            </span>
          </div>

          {ended ? (
            <Link
              href={eventHref(event.slug)}
              className={cn(
                buttonClassName,
                "border border-border text-foreground hover:border-primary/50 hover:text-primary",
              )}
            >
              {t("viewEvent")}
            </Link>
          ) : (
            <Link
              href={eventHref(event.slug)}
              aria-disabled={soldOut || undefined}
              className={cn(
                buttonClassName,
                "bg-primary text-primary-foreground transition-[filter] hover:brightness-110",
                soldOut && "pointer-events-none opacity-50",
              )}
            >
              {soldOut ? t("soldOut") : t("viewJoin")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
