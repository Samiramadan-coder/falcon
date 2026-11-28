import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { cn, formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { scenicFlights, scenicFlightHref } from "@/constants/flights";
import SectionHeading from "@/components/reusable/section-heading";
import { pickBySlug, type HomeSectionContent } from "@/lib/home-sections";

// The first route is featured: a tall tile spanning two rows on desktop.
// On phones the tiles become a horizontal swipe strip.
// The dashboard picks which routes show, and in what order.
export default async function HomeRoutes({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const t = await getTranslations();
  const flights = pickBySlug(scenicFlights, section?.items.routes);

  return (
    <section id="experiences" className="scroll-mt-24">
      <SectionHeading
        title={
          section?.title ??
          t("Pages.Home.routes.title", { count: flights.length })
        }
        description={section?.subtitle ?? t("Pages.Home.routes.description")}
      />

      <ul className="-mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:mt-14 md:grid md:auto-rows-[300px] md:grid-cols-2 md:gap-4.5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-[1.25fr_1fr_1fr] [&::-webkit-scrollbar]:hidden">
        {flights.map((flight, index) => {
          const featured = index === 0;

          return (
            <motion.li
              key={flight.id}
              {...fadeUp(index * 0.08)}
              className={cn(
                "h-85 w-[78%] shrink-0 snap-start md:h-auto md:w-auto",
                featured && "md:col-span-2 lg:col-span-1 lg:row-span-2",
              )}
            >
              <Link
                href={scenicFlightHref(flight.id)}
                className="group relative block size-full overflow-hidden rounded-[26px] border border-border"
              >
                <Image
                  src={flight.image}
                  alt=""
                  fill
                  sizes={
                    featured
                      ? "(min-width: 1024px) 480px, 100vw"
                      : "(min-width: 1024px) 380px, 78vw"
                  }
                  placeholder="blur"
                  className="object-cover transition-transform duration-400 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,14,24,0.85)_0%,rgba(8,14,24,0.35)_45%,transparent_75%)]"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                  <h3
                    className={cn(
                      "text-balance font-big-shoulders font-semibold leading-[0.95] rtl:leading-[1.2]",
                      featured
                        ? "max-w-80 text-[40px] lg:text-[64px]"
                        : "text-[30px] md:text-[40px]",
                    )}
                  >
                    {t(`ScenicFlights.${flight.key}.name`)}
                  </h3>
                  <p className="flex shrink-0 flex-col items-end text-end">
                    <span className="text-[14px]">
                      {t("Pages.TrialFlights.duration", {
                        minutes: flight.durationMin,
                      })}
                    </span>
                    <span className="text-[17px] font-bold text-primary">
                      {t("Pages.TrialFlights.price", {
                        amount: formatAmount(flight.pricePerSeatAed),
                      })}
                    </span>
                    {featured && (
                      <span className="text-[13px] text-foreground-2">
                        {t("Pages.Home.routes.perSeat")}
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
