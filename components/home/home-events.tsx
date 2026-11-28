import Image from "next/image";
import * as motion from "motion/react-client";
import { getFormatter, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { eventHref, upcomingEvents } from "@/constants/events";
import SectionHeading from "@/components/reusable/section-heading";
import type { HomeSectionContent } from "@/lib/home-sections";

export default async function HomeEvents({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const t = await getTranslations();
  const format = await getFormatter();

  return (
    <section id="events" className="scroll-mt-24">
      <SectionHeading
        title={section?.title ?? t("Pages.Home.events.title")}
        description={section?.subtitle ?? t("Pages.Home.events.description")}
      />

      <ul className="mt-10 grid grid-cols-1 gap-5 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
        {upcomingEvents.map((event, index) => {
          const date = new Date(`${event.date}T12:00:00`);
          const name = t(`Pages.Events.items.${event.key}.name`);
          const price =
            event.priceAed === 0
              ? t("Pages.Home.events.free")
              : t("Pages.Home.events.price", {
                  amount: formatAmount(event.priceAed),
                });

          return (
            <motion.li key={event.id} {...fadeUp(index * 0.1)} className="flex">
              <Link
                href={eventHref(event.id)}
                className="group flex w-full flex-col overflow-hidden rounded-[28px] border border-border bg-card"
              >
                <div className="relative h-60 overflow-hidden">
                  <Image
                    src={event.image}
                    alt={name}
                    fill
                    sizes="(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"
                    placeholder="blur"
                    className="object-cover transition-transform duration-400 group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                </div>
                <div className="flex flex-1 items-stretch gap-5 p-5 md:p-6">
                  <p className="flex w-16 shrink-0 flex-col items-center border-e border-border pe-5">
                    <span className="font-big-shoulders text-[44px] font-extrabold leading-none">
                      {format.dateTime(date, { day: "2-digit" })}
                    </span>
                    <span className="mt-1 text-[14px] text-foreground-2">
                      {format.dateTime(date, { month: "short" })}
                    </span>
                  </p>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h3 className="font-big-shoulders text-[26px] font-semibold leading-tight md:text-[30px] rtl:leading-[1.3]">
                      {name}
                    </h3>
                    <p className="line-clamp-2 text-[14px] text-foreground-2">
                      {t(`Pages.Events.items.${event.key}.description`)}
                    </p>
                    <p className="mt-auto pt-1 text-[14px] font-bold text-primary">
                      {event.spotsRemaining > 0
                        ? t("Pages.Home.events.placesLeft", {
                            price,
                            count: event.spotsRemaining,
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
