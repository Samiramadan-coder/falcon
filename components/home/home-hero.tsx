import { Suspense } from "react";
import HeroWeather from "./hero-weather";
import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { loadForSection, type HomeSectionContent } from "@/lib/home-sections";
import DashboardImage from "@/components/reusable/dashboard-image";
import { drift, rise } from "@/lib/motion";
import HomeButtons from "./home-buttons";
import HeroPlane from "./hero-plane";
import CompassStrip from "./compass-strip";
import QuickBooking, {
  type QuickBookingChoice,
  type QuickBookingItem,
} from "./quick-booking";
import { getFeatures } from "@/lib/site-config";
import { getFleet } from "@/lib/fleet";
import { getTrialRoutes } from "@/lib/trial-routes";
import type { FeatureChecks } from "@/lib/site-features";
import { bookingExperiences } from "@/constants/home";
import { aircraftBookingHref, aircraftHref } from "@/constants/fleet";
import { scenicFlightBookingHref, scenicFlightHref } from "@/constants/flights";

// What the quick booking bar offers: each experience whose page is open,
// with the aircraft (or trial routes) it can be booked on. An experience
// whose list fails to load, or has nothing to book, is left out.
async function quickBookingChoices({
  onlyOn,
  isHrefOn,
}: FeatureChecks): Promise<QuickBookingChoice[]> {
  const open = onlyOn(bookingExperiences).map((item) => item.key);
  const wants = (key: QuickBookingChoice["key"]) => open.includes(key);
  const [locale, fleet, routes] = await Promise.all([
    getLocale() as Promise<Locale>,
    wants("pilot") || wants("selffly")
      ? loadForSection("quick booking fleet", () => getFleet())
      : null,
    wants("trial")
      ? loadForSection("quick booking routes", () => getTrialRoutes())
      : null,
  ]);

  // Straight into the booking flow; with online booking switched off, the
  // item's own page, which offers to get in touch.
  const target = (booking: string, page: string) =>
    isHrefOn(booking)
      ? { href: booking, bookable: true }
      : { href: page, bookable: false };

  const aircraftItems = (pilot: "with_pilot" | "self_fly") =>
    (fleet ?? [])
      .filter((aircraft) =>
        pilot === "with_pilot"
          ? aircraft.pilot_allowed && aircraft.seats_with_pilot > 0
          : aircraft.self_fly_allowed && aircraft.seats_self_fly > 0,
      )
      .map((aircraft): QuickBookingItem => ({
        slug: aircraft.slug,
        trialRoute: null,
        name: aircraft.name[locale],
        seats:
          pilot === "with_pilot"
            ? aircraft.seats_with_pilot
            : aircraft.seats_self_fly,
        hours: aircraft.min_hours,
        pilot,
        ...target(
          aircraftBookingHref(aircraft.slug),
          aircraftHref(aircraft.slug),
        ),
      }));

  const items: Record<QuickBookingChoice["key"], QuickBookingItem[] | null> = {
    pilot: aircraftItems("with_pilot"),
    selffly: aircraftItems("self_fly"),
    trial: (routes ?? []).map((route) => ({
      slug: route.aircraft.slug,
      trialRoute: route.slug,
      name: route.name[locale],
      seats: route.seats,
      // Unused: a route's departures don't depend on the length.
      hours: 1,
      pilot: null,
      ...target(
        scenicFlightBookingHref(route.slug),
        scenicFlightHref(route.slug),
      ),
    })),
    // Nothing to pick: the bar opens the academy page.
    academy: null,
  };

  return open.flatMap((key): QuickBookingChoice[] => {
    const list = items[key];
    if (list === null) return [{ key, items: [] }];
    return list.length > 0 ? [{ key, items: list }] : [];
  });
}

// The dashboard's hero section; quick booking sits inside it when its own
// section is on.
export default async function HomeHero({
  section,
  showQuickBooking,
}: {
  section?: HomeSectionContent;
  showQuickBooking: boolean;
}) {
  const [t, features] = await Promise.all([getTranslations(), getFeatures()]);
  const { onlyOn } = features;
  // The bar goes when it has nothing left to offer.
  const choices = showQuickBooking ? await quickBookingChoices(features) : [];
  const buttons = onlyOn(
    section?.buttons ?? [
      { href: "/fleet", label: t("Pages.Home.hero.book"), style: "primary" },
      {
        href: "/trial-flights",
        label: t("Pages.Home.hero.trialFlights"),
        style: "secondary",
      },
    ],
  );

  return (
    <section
      aria-labelledby="home-hero-title"
      // Full-bleed from the very top of the page; the fixed header sits on it.
      className="relative isolate flex min-h-[max(640px,100svh)] flex-col overflow-hidden md:h-235 md:min-h-0"
    >
      <motion.div {...drift} className="absolute inset-0 -z-10">
        <DashboardImage
          image={section?.background ?? section?.image}
          alt=""
          placeholderIcon={false}
          sizes="100vw"
          className="object-cover"
          preload
        />
      </motion.div>
      <div
        aria-hidden="true"
        // On phones the text starts much higher, over the bright sunset, so
        // the dark part does too.
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(13,24,40,0.55)_0%,rgba(13,24,40,0.15)_20%,rgba(13,24,40,0.6)_38%,rgba(13,24,40,0.85)_60%,var(--background)_100%)] md:bg-[linear-gradient(180deg,rgba(13,24,40,0.55)_0%,transparent_30%,transparent_52%,rgba(13,24,40,0.92)_88%,var(--background)_100%)]"
      />

      {/* Keeps the plane clear of the header on phones, where it is in flow. */}
      <div aria-hidden="true" className="h-24 shrink-0 md:hidden" />
      <HeroPlane />

      <div className="relative z-2 mt-auto flex w-full flex-col px-5 pt-4 pb-6 md:px-14 md:pb-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-130">
            {section?.eyebrow && (
              <motion.p
                {...rise()}
                className="mb-3 text-[15px] font-semibold text-primary"
              >
                {section.eyebrow}
              </motion.p>
            )}
            <motion.h1
              id="home-hero-title"
              {...rise()}
              className="mb-5 text-balance font-big-shoulders text-[40px] font-extrabold leading-[0.95] md:mb-6 md:text-[56px] lg:text-[72px] rtl:leading-[1.2]"
            >
              {section?.title ?? t("Pages.Home.hero.title")}
            </motion.h1>
            <motion.div {...rise(0.12)}>
              <p className="text-pretty text-[18px] leading-[1.55] md:text-[20px]">
                {section?.subtitle ?? t("Pages.Home.hero.description")}
              </p>
              {buttons.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-3">
                  <HomeButtons buttons={buttons} />
                </div>
              )}
            </motion.div>
          </div>

          <motion.div
            {...rise(0.12)}
            className="flex flex-col gap-1.5 text-[14px] leading-snug text-foreground-2/80 md:shrink-0 md:items-end md:text-end"
          >
            {features.isFeatureOn("liveWeather") && (
              <Suspense fallback={null}>
                <HeroWeather />
              </Suspense>
            )}
            <p>{t("Pages.Home.hero.airfield")}</p>
          </motion.div>
        </div>

        <motion.div {...rise(0.12)} className="mt-10 hidden md:block">
          <CompassStrip />
        </motion.div>

        {choices.length > 0 && (
          <motion.div {...rise(0.12)} className="mt-8 md:mt-0">
            <QuickBooking choices={choices} />
          </motion.div>
        )}
      </div>
    </section>
  );
}
