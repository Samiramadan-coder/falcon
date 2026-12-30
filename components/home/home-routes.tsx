import {
  loadForSection,
  pickBySlug,
  type HomeSectionContent,
} from "@/lib/home-sections";

import Image from "next/image";
import { fadeUp } from "@/lib/motion";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { cn, formatAmount } from "@/lib/utils";
import { getTrialRoutes } from "@/lib/trial-routes";
import { getLocale, getTranslations } from "next-intl/server";
import SectionHeading from "@/components/reusable/section-heading";
import { scenicFlightHref } from "@/constants/flights";
import ImagePlaceholder from "@/components/reusable/image-placeholder";

// The routes from GET /v1/trial-routes; the dashboard picks which show, and
// in what order. The first is featured: a tall tile spanning two rows on
// desktop. On phones the tiles become a horizontal swipe strip. Left out if
// the API fails or none are left.
export default async function HomeRoutes({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, locale, routes] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    loadForSection("trial routes", () => getTrialRoutes()),
  ]);
  const shown = pickBySlug(routes ?? [], section?.items.routes);
  if (shown.length === 0) return null;

  return (
    <section id="experiences" className="scroll-mt-24">
      <SectionHeading
        title={
          section?.title ??
          t("Pages.Home.routes.title", { count: shown.length })
        }
        description={section?.subtitle ?? t("Pages.Home.routes.description")}
      />

      <ul className="-mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 scrollbar-none md:mx-0 md:mt-14 md:grid md:auto-rows-75 md:grid-cols-2 md:gap-4.5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-[1.25fr_1fr_1fr] [&::-webkit-scrollbar]:hidden">
        {shown.map((route, index) => {
          const featured = index === 0;
          // The cover is the image with the lowest sort_order.
          const cover = route.images.toSorted(
            (a, b) => a.sort_order - b.sort_order,
          )[0];

          return (
            <motion.li
              key={route.id}
              {...fadeUp(index * 0.08)}
              className={cn(
                "h-85 w-[78%] shrink-0 snap-start md:h-auto md:w-auto",
                featured && "md:col-span-2 lg:col-span-1 lg:row-span-2",
              )}
            >
              <Link
                href={scenicFlightHref(route.slug)}
                className="group relative block size-full overflow-hidden rounded-[26px] border border-border bg-card"
              >
                {cover ? (
                  <Image
                    src={cover.url}
                    alt=""
                    fill
                    sizes={
                      featured
                        ? "(min-width: 1024px) 480px, 100vw"
                        : "(min-width: 1024px) 380px, 78vw"
                    }
                    className="object-cover transition-transform duration-400 group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                ) : (
                  <ImagePlaceholder />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,14,24,0.85)_0%,rgba(8,14,24,0.35)_45%,transparent_75%)]"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                  <h3
                    className={cn(
                      "text-balance font-big-shoulders font-semibold",
                      featured
                        ? "max-w-80 text-[40px] lg:text-[48px] xl:text-[64px]"
                        : "text-[30px] md:text-[40px] lg:max-xl:text-[32px]",
                      // After the sizes: cn drops a line height set before one.
                      "leading-[0.95] rtl:leading-[1.2]",
                    )}
                  >
                    {route.name[locale]}
                  </h3>
                  <p className="flex shrink-0 flex-col items-end text-end">
                    <span className="text-[14px]">
                      {t("Pages.TrialFlights.duration", {
                        minutes: route.duration_minutes,
                      })}
                    </span>
                    <span className="text-[17px] font-bold text-primary">
                      {t("Pages.TrialFlights.price", {
                        amount: formatAmount(route.seat_price.amount / 100),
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
