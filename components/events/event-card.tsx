import Image from "next/image";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { Clock, MapPin } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { eventHref, type UpcomingEvent } from "@/constants/events";

export default async function EventCard({ event }: { event: UpcomingEvent }) {
  const t = await getTranslations();
  const format = await getFormatter();
  const soldOut = event.spotsRemaining <= 0;
  const name = t(`Pages.Events.items.${event.key}.name`);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative h-55 shrink-0">
        <Image
          src={event.image}
          alt={name}
          fill
          sizes="(min-width: 1100px) 1060px, 100vw"
          placeholder="blur"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background/85"
        />
        <p className="absolute inset-s-4 top-4 rounded-2xl border border-primary/40 bg-background/75 px-3 py-1.5 text-[14px] text-primary">
          {format.dateTime(new Date(event.date), {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="flex flex-col gap-3.5 p-6">
        <div>
          <h3 className="font-big-shoulders text-[20px] font-extrabold">
            <Link href={eventHref(event.id)} className="hover:text-primary">
              {name}
            </Link>
          </h3>
          <div className="mt-2 flex flex-wrap gap-4 text-[14px] text-foreground-2">
            <span dir="ltr" className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {event.time}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {t(`Pages.Events.items.${event.key}.location`)}
            </span>
          </div>
        </div>

        <p className="text-[14px] font-light leading-relaxed text-foreground-2">
          {t(`Pages.Events.items.${event.key}.description`)}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-border pt-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-[14px] text-primary">
              {soldOut
                ? t("Pages.Events.noSpots")
                : t("Pages.Events.spotsRemaining", {
                    count: event.spotsRemaining,
                  })}
            </span>
            <span className="font-big-shoulders text-[17px] font-extrabold">
              {event.priceAed === 0
                ? t("Pages.Events.free")
                : t("Pages.Events.price", { amount: event.priceAed })}
            </span>
          </div>

          <Link
            href={eventHref(event.id)}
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
