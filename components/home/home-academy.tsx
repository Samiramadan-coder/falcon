import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getCourses } from "@/lib/academy";
import type { Locale } from "@/i18n/routing";
import { courseHref } from "@/constants/academy";
import { HOME_COURSE_COUNT, traineeJourney } from "@/constants/home";
import HomeButtons from "./home-buttons";
import { loadForSection, type HomeSectionContent } from "@/lib/home-sections";
import DashboardImage from "@/components/reusable/dashboard-image";
import { getFeatures } from "@/lib/site-config";

// Sits on the light "paper" band of the home page.
export default async function HomeAcademy({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, locale, courses, { onlyOn }] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    // The list drops out if the API fails; the rest of the section stays.
    loadForSection("courses", getCourses),
    getFeatures(),
  ]);
  const shownCourses = (courses ?? []).slice(0, HOME_COURSE_COUNT);
  const buttons = onlyOn(
    section?.buttons ?? [
      {
        href: "/academy",
        label: t("Pages.Home.academy.explore"),
        style: "primary",
      },
      {
        href: "/contact",
        label: t("Pages.Home.academy.talk"),
        style: "secondary",
      },
    ],
  );

  return (
    <section
      id="academy"
      className="grid scroll-mt-24 items-start gap-10 xl:grid-cols-2 xl:gap-14"
    >
      <motion.div
        {...fadeUp()}
        className="relative h-105 w-full overflow-hidden rounded-[28px] xl:h-160"
      >
        <DashboardImage
          image={section?.image}
          alt={t("Pages.Home.academy.imageAlt")}
          // The band is light, so the box is drawn in ink.
          placeholderClassName="bg-ink/8 text-ink/30"
          sizes="(min-width: 1280px) 640px, 100vw"
          className="object-cover"
        />
      </motion.div>

      <motion.div {...fadeUp(0.1)} className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <h2 className="text-balance font-big-shoulders text-[52px] font-extrabold leading-[0.9] md:text-[72px] xl:text-[96px] rtl:leading-[1.15] rtl:md:text-[64px] rtl:xl:text-[80px]">
            {section?.title ?? t("Pages.Home.academy.title")}
          </h2>
          <p className="max-w-140 text-pretty text-[19px] leading-relaxed text-ink-2">
            {section?.subtitle ?? t("Pages.Home.academy.description")}
          </p>
        </div>

        {shownCourses.length > 0 && (
          <ul>
            {shownCourses.map((course) => (
              <li
                key={course.id}
                className="border-b border-ink/15 first:border-t"
              >
                <Link
                  href={courseHref(course.slug)}
                  className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 md:max-xl:flex-nowrap"
                >
                  <div className="min-w-0">
                    <h3 className="font-big-shoulders text-[28px] font-semibold leading-tight transition-opacity group-hover:opacity-70 md:text-[34px] rtl:leading-[1.25]">
                      {course.name[locale]}
                    </h3>
                    <p className="mt-1 text-[14px] text-ink-2">
                      {t("Pages.Home.academy.meta", {
                        weeks: course.duration_weeks,
                        hours: course.total_hours,
                      })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-6">
                    {course.installments_allowed && (
                      <span className="hidden text-[14px] text-ink-2 sm:block">
                        {t("Pages.Home.academy.installments")}
                      </span>
                    )}
                    <span className="font-big-shoulders text-[24px] font-semibold text-ember md:text-[28px]">
                      {t("Pages.Home.academy.from", {
                        amount: formatAmount(course.price.amount / 100),
                      })}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-3">
          <ol
            aria-label={t("Pages.Home.academy.journeyLabel")}
            className="flex flex-wrap gap-2"
          >
            {traineeJourney.map((key) => (
              <li
                key={key}
                className="rounded-full border border-ink/25 px-3.5 py-1.5 text-[13px] text-ink-2"
              >
                {t(`Pages.Home.academy.journey.${key}`)}
              </li>
            ))}
          </ol>
          <p className="text-[13px] text-ink-2">
            {t("Pages.Home.academy.droneNote")}
          </p>
        </div>

        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <HomeButtons
              buttons={buttons}
              ghostClassName="border-ink/35 hover:bg-ink/5"
            />
          </div>
        )}
      </motion.div>
    </section>
  );
}
