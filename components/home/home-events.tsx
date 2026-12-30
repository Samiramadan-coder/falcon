import Image from "next/image";
import { fadeUp } from "@/lib/motion";
import { Link } from "@/i18n/navigation";
import { getEvents } from "@/lib/events";
import { cn, formatAmount } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { HOME_EVENT_COUNT } from "@/constants/home";
import { EVENT_TIME_ZONE, eventHref } from "@/constants/events";
import SectionHeading from "@/components/reusable/section-heading";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { loadForSection, type HomeSectionContent } from "@/lib/home-sections";

// The next few upcoming events from GET /v1/events. Left out if the API
// fails or nothing is coming up.
export default async function HomeEvents({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, format, locale, events] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getLocale() as Promise<Locale>,
    loadForSection("events", () => getEvents({ when: "upcoming" })),
  ]);
  const shown = (events ?? []).slice(0, HOME_EVENT_COUNT);
  if (shown.length === 0) return null;

  return (
    <section id="events" className="scroll-mt-24">
      <SectionHeading
        title={section?.title ?? t("Pages.Home.events.title")}
        description={section?.subtitle ?? t("Pages.Home.events.description")}
      />

      <ul className="mt-10 grid grid-cols-1 gap-5 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((event, index) => {
          const date = new Date(event.starts_at);
          const name = event.name[locale];
          const price = event.is_free
            ? t("Pages.Home.events.free")
            : t("Pages.Home.events.price", {
                amount: formatAmount(event.price.amount / 100),
              });
          // The cover is the image with the lowest sort_order.
          const cover = event.images.toSorted(
            (a, b) => a.sort_order - b.sort_order,
          )[0];
          // The odd one out in the two tablet columns takes the whole row.
          const wide = index % 2 === 0 && index === shown.length - 1;

          return (
            <motion.li
              key={event.id}
              {...fadeUp(index * 0.1)}
              className={cn("flex", wide && "md:max-lg:col-span-2")}
            >
              <Link
                href={eventHref(event.slug)}
                className={cn(
                  "group flex w-full flex-col overflow-hidden rounded-[28px] border border-border bg-card",
                  wide && "md:max-lg:flex-row",
                )}
              >
                <div
                  className={cn(
                    "relative flex h-60 items-center justify-center overflow-hidden bg-foreground/5",
                    wide && "md:max-lg:w-1/2 md:max-lg:shrink-0",
                  )}
                >
                  {cover ? (
                    <Image
                      src={cover.url}
                      alt={name}
                      fill
                      sizes="(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-400 group-hover:scale-[1.04] motion-reduce:transition-none"
                    />
                  ) : (
                    <CalendarDays
                      className="size-14 text-foreground-2/30"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="flex flex-1 items-stretch gap-5 p-5 md:p-6">
                  <p className="flex w-16 shrink-0 flex-col items-center border-e border-border pe-5">
                    <span className="font-big-shoulders text-[44px] font-extrabold leading-none">
                      {format.dateTime(date, {
                        day: "2-digit",
                        timeZone: EVENT_TIME_ZONE,
                      })}
                    </span>
                    <span className="mt-1 text-[14px] text-foreground-2">
                      {format.dateTime(date, {
                        month: "short",
                        timeZone: EVENT_TIME_ZONE,
                      })}
                    </span>
                  </p>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h3 className="font-big-shoulders text-[26px] font-semibold leading-tight md:text-[30px] rtl:leading-[1.3]">
                      {name}
                    </h3>
                    <p className="line-clamp-2 text-[14px] text-foreground-2">
                      {event.description[locale]}
                    </p>
                    <p className="mt-auto pt-1 text-[14px] font-bold text-primary">
                      {event.spots_left > 0
                        ? t("Pages.Home.events.placesLeft", {
                            price,
                            count: event.spots_left,
                          })
                        : t("Pages.Home.events.soldOut", { price })}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
