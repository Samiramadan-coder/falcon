import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { cn, formatAmount } from "@/lib/utils";
import { aircraft, aircraftHref } from "@/constants/fleet";
import PillLink from "@/components/reusable/pill-link";
import SectionHeading from "@/components/reusable/section-heading";
import { pickBySlug, type HomeSectionContent } from "@/lib/home-sections";

const badgeClassName = "rounded-full border px-3.5 py-1.5 text-[13px]";

// The dashboard picks which aircraft show, and in what order.
export default async function HomeFleet({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const t = await getTranslations();
  const shown = pickBySlug(aircraft, section?.items.aircraft);

  return (
    <section id="our-fleet" className="scroll-mt-24">
      <SectionHeading
        title={section?.title ?? t("Pages.Home.fleet.title")}
        description={section?.subtitle ?? t("Pages.Home.fleet.description")}
      />

      <ul className="mt-10 grid grid-cols-1 gap-6 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((item, index) => {
          const prefix = `Pages.Fleet.aircraft.${item.key}` as const;

          return (
            <motion.li
              key={item.id}
              {...fadeUp(index * 0.1)}
              className="flex flex-col overflow-hidden rounded-[26px] border border-border bg-card"
            >
              <div className="relative h-75 w-full">
                <Image
                  src={item.image}
                  alt={t(`${prefix}.name`)}
                  fill
                  sizes="(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col gap-4 p-7">
                <p className="text-[14px] text-foreground-2/80">
                  {t(`${prefix}.type`)}
                </p>
                <h3 className="font-big-shoulders text-[44px] font-semibold leading-none rtl:leading-[1.25]">
                  {t(`${prefix}.name`)}
                </h3>
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-foreground-2">
                  <li>{t("Pages.Fleet.seats", { count: item.seats })}</li>
                  <li dir="ltr">
                    {t("Pages.Fleet.speed", { speed: item.speedKmh })}
                  </li>
                  <li>{t(`${prefix}.highlight`)}</li>
                </ul>
                <ul className="flex flex-wrap gap-2">
                  <li
                    className={cn(
                      badgeClassName,
                      item.withPilot
                        ? "border-border text-foreground-2"
                        : "border-border/50 text-foreground-2/50 line-through",
                    )}
                  >
                    {t("Pages.Home.fleet.withPilot")}
                    {!item.withPilot && (
                      <span className="sr-only">
                        {t("Pages.Home.fleet.unavailable")}
                      </span>
                    )}
                  </li>
                  <li
                    className={cn(
                      badgeClassName,
                      "border-border text-foreground-2",
                    )}
                  >
                    {t("Pages.Home.fleet.selfFly")}
                  </li>
                </ul>

                <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-5">
                  <div className="min-w-0">
                    <p className="font-big-shoulders text-[40px] font-extrabold leading-none text-primary">
                      {t("Pages.Home.fleet.price", {
                        amount: formatAmount(item.priceAedPerHour),
                      })}
                    </p>
                    <p className="mt-2 text-[13px] leading-snug text-foreground-2/80">
                      {item.withPilot
                        ? t("Pages.Home.fleet.notePilotFee")
                        : t("Pages.Home.fleet.note")}
                    </p>
                  </div>
                  <PillLink
                    href={aircraftHref(item.id)}
                    className="px-4.5 py-2.5 text-sm"
                  >
                    {t("Pages.Home.fleet.book")}
                  </PillLink>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
