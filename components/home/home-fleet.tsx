import {
  loadForSection,
  pickBySlug,
  type HomeSectionContent,
} from "@/lib/home-sections";

import Image from "next/image";
import { Plane } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import { getFleet } from "@/lib/fleet";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { cn, formatAmount } from "@/lib/utils";
import { getFeatures } from "@/lib/site-config";
import { aircraftBookingHref, aircraftHref } from "@/constants/fleet";
import PillLink from "@/components/reusable/pill-link";
import { getBusinessSettings } from "@/lib/business-settings";
import { getLocale, getTranslations } from "next-intl/server";
import SectionHeading from "@/components/reusable/section-heading";

const badgeClassName = "rounded-full border px-3.5 py-1.5 text-[13px]";

// A badge for a way to fly: struck through when the aircraft doesn't offer it.
function ModeBadge({
  available,
  label,
  unavailableLabel,
}: {
  available: boolean;
  label: string;
  unavailableLabel: string;
}) {
  return (
    <li
      className={cn(
        badgeClassName,
        available
          ? "border-border text-foreground-2"
          : "border-border/50 text-foreground-2/50 line-through",
      )}
    >
      {label}
      {!available && <span className="sr-only">{unavailableLabel}</span>}
    </li>
  );
}

// The aircraft from GET /v1/aircraft; the dashboard picks which show, and in
// what order. Left out if the API fails or none are left.
export default async function HomeFleet({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, locale, fleet, settings, { isFeatureOn, isHrefOn }] =
    await Promise.all([
      getTranslations(),
      getLocale() as Promise<Locale>,
      loadForSection("fleet", () => getFleet()),
      getBusinessSettings(),
      getFeatures(),
    ]);

  // Self-Fly isn't mentioned at all while it's switched off.
  const selfFly = isFeatureOn("selfFly");
  // Book starts the booking flow, like the aircraft page. With online booking
  // switched off it opens the aircraft page, which offers to get in touch.
  const bookHref = (slug: string) => {
    const href = aircraftBookingHref(slug);
    return isHrefOn(href) ? href : aircraftHref(slug);
  };
  const shown = pickBySlug(fleet ?? [], section?.items.aircraft);
  if (shown.length === 0) return null;

  return (
    <section id="our-fleet" className="scroll-mt-24">
      <SectionHeading
        title={section?.title ?? t("Pages.Home.fleet.title")}
        description={section?.subtitle ?? t("Pages.Home.fleet.description")}
      />

      <ul
        className={cn(
          "mt-10 grid grid-cols-1 gap-6 md:mt-14 md:grid-cols-2",
          // Two would leave a gap beside them on a tablet.
          shown.length > 2 ? "lg:grid-cols-3" : "xl:grid-cols-3",
        )}
      >
        {shown.map((item, index) => {
          const name = item.name[locale];
          const seats = Math.max(item.seats_with_pilot, item.seats_self_fly);
          const highlight = item.highlights[0]?.[locale];
          // The cover is the image with the lowest sort_order.
          const cover = item.images.toSorted(
            (a, b) => a.sort_order - b.sort_order,
          )[0];

          return (
            <motion.li
              key={item.id}
              {...fadeUp(index * 0.1)}
              className="flex flex-col overflow-hidden rounded-[26px] border border-border bg-card"
            >
              <div className="relative flex h-75 w-full items-center justify-center bg-foreground/5">
                {cover ? (
                  <Image
                    src={cover.url}
                    alt={name}
                    fill
                    sizes="(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <Plane
                    className="size-14 text-foreground-2/30"
                    strokeWidth={1}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col gap-4 p-7">
                <p className="text-[14px] text-foreground-2/80">
                  {t(`Pages.Fleet.filters.${item.category}`)}
                </p>
                <h3 className="font-big-shoulders text-[44px] font-semibold leading-none rtl:leading-tight">
                  {name}
                </h3>
                <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-foreground-2">
                  <li>{t("Pages.Fleet.seats", { count: seats })}</li>
                  <li dir="ltr">
                    {t("Pages.Fleet.speed", { speed: item.cruise_speed_kmh })}
                  </li>
                  {highlight && <li>{highlight}</li>}
                </ul>
                <ul className="flex flex-wrap gap-2">
                  <ModeBadge
                    available={item.pilot_allowed}
                    label={t("Pages.Home.fleet.withPilot")}
                    unavailableLabel={t("Pages.Home.fleet.unavailable")}
                  />
                  {selfFly && (
                    <ModeBadge
                      available={item.self_fly_allowed}
                      label={t("Pages.Home.fleet.selfFly")}
                      unavailableLabel={t("Pages.Home.fleet.unavailable")}
                    />
                  )}
                </ul>

                <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-5">
                  <div className="min-w-0">
                    <p className="font-big-shoulders text-[40px] font-extrabold leading-none text-primary">
                      {t("Pages.Home.fleet.price", {
                        amount: formatAmount(item.hourly_price.amount / 100),
                      })}
                    </p>
                    <p className="mt-2 text-[13px] leading-snug text-foreground-2/80">
                      {t(
                        item.pilot_allowed
                          ? "Pages.Home.fleet.notePilotFee"
                          : "Pages.Home.fleet.note",
                        { vat: settings.tax.vat_rate_percent },
                      )}
                    </p>
                  </div>
                  <PillLink
                    href={bookHref(item.slug)}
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
