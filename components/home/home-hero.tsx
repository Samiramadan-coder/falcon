import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";
import { drift, rise } from "@/lib/motion";
import PillLink from "@/components/reusable/pill-link";
import heroSky from "@/public/images/hz-hero-sky.jpg";
import HeroPlane from "./hero-plane";
import CompassStrip from "./compass-strip";
import QuickBooking from "./quick-booking";

// Fades in after the headline has risen.
const fadeLate = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.7, ease: "easeOut", delay: 1 },
} as const;

export default async function HomeHero() {
  const [t, enabled] = await Promise.all([
    getTranslations(),
    getFeatureCheck(),
  ]);

  return (
    <section
      aria-labelledby="home-hero-title"
      // Full-bleed from the very top of the page; the fixed header sits on it.
      className="relative isolate flex min-h-[max(640px,100svh)] flex-col overflow-hidden md:h-235 md:min-h-0"
    >
      <motion.div {...drift} className="absolute inset-0 -z-10">
        <Image
          src={heroSky}
          alt=""
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover"
          preload
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(13,24,40,0.55)_0%,transparent_30%,transparent_52%,rgba(13,24,40,0.92)_88%,var(--background)_100%)]"
      />

      {/* Keeps the plane clear of the header on phones, where it is in flow. */}
      <div aria-hidden="true" className="h-24 shrink-0 md:hidden" />
      <HeroPlane />

      <div className="relative z-2 mt-auto flex w-full flex-col px-5 pt-4 pb-6 md:px-14 md:pb-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-130">
            <motion.h1
              id="home-hero-title"
              {...rise()}
              className="mb-5 text-balance font-big-shoulders text-[40px] font-extrabold leading-[0.95] md:mb-6 md:text-[56px] lg:text-[72px] rtl:leading-[1.2]"
            >
              {t("Pages.Home.hero.title")}
            </motion.h1>
            <motion.div {...fadeLate}>
              <p className="text-pretty text-[18px] leading-[1.55] md:text-[20px]">
                {t("Pages.Home.hero.description")}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {enabled("hourlyFlights") && (
                  <PillLink href="/fleet">{t("Pages.Home.hero.book")}</PillLink>
                )}
                {enabled("trialFlights") && (
                  <PillLink href="/trial-flights" variant="ghost">
                    {t("Pages.Home.hero.trialFlights")}
                  </PillLink>
                )}
              </div>
            </motion.div>
          </div>

          <motion.p
            {...fadeLate}
            className="text-[14px] leading-snug text-foreground-2/80 md:text-end"
          >
            {t("Pages.Home.hero.airfield")}
          </motion.p>
        </div>

        <motion.div {...fadeLate} className="mt-10 hidden md:block">
          <CompassStrip />
        </motion.div>

        {enabled("quickBooking") && (
          <motion.div {...fadeLate} className="mt-8 md:mt-0">
            <QuickBooking />
          </motion.div>
        )}
      </div>
    </section>
  );
}
