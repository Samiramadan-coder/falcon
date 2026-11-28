import Image from "next/image";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { ClubEvent } from "@/types/events";
import { EVENT_TIME_ZONE, eventHref } from "@/constants/events";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

export default async function PastEventCard({ event }: { event: ClubEvent }) {
  const t = await getTranslations();
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const soldOut = event.spots_left <= 0;
  // The cover leads; the next three images make the strip under the recap.
  const [cover, ...gallery] = event.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative h-50">
        {cover ? (
          <Image
            src={cover.url}
            alt=""
            fill
            sizes="(min-width: 768px) 530px, 100vw"
            className="object-cover opacity-75"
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
          className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background/90"
        />
        <span
          className={cn(
            "absolute inset-s-4 top-4 rounded-2xl border px-3 py-1.5 text-[14px]",
            soldOut
              ? "border-destructive/50 bg-destructive/18 text-destructive"
              : "border-foreground-2/40 bg-foreground-2/15 text-foreground-2",
          )}
        >
          {t(`Pages.Events.badges.${soldOut ? "soldOut" : "completed"}`)}
        </span>
        <div className="absolute inset-x-4.5 bottom-4">
          <h3 className="font-big-shoulders text-[19px] font-extrabold">
            <Link href={eventHref(event.slug)} className="hover:text-primary">
              {event.name[locale]}
            </Link>
          </h3>
          <p className="mt-1 text-[14px] text-primary">
            {format.dateTime(new Date(event.starts_at), {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: EVENT_TIME_ZONE,
            })}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5.5">
        <p className="text-[14px] font-light leading-relaxed text-foreground-2">
          {event.description[locale]}
        </p>
        {gallery.length > 0 && (
          <ul className="flex gap-2">
            {gallery.slice(0, 3).map((photo) => (
              <li
                key={photo.id}
                className="relative size-18 shrink-0 overflow-hidden rounded-2xl"
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
