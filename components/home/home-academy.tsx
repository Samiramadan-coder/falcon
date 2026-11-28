import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { courseHref, courses } from "@/constants/academy";
import { HOME_COURSE_COUNT, traineeJourney } from "@/constants/home";
import HomeButtons from "./home-buttons";
import type { HomeSectionContent } from "@/lib/home-sections";
import academyHero from "@/public/images/academy-hero.png";

// Sits on the light "paper" band of the home page.
export default async function HomeAcademy({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const t = await getTranslations();
  const buttons = section?.buttons ?? [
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
  ];

  return (
    <section
      id="academy"
      className="grid scroll-mt-24 items-start gap-10 lg:grid-cols-2 lg:gap-14"
    >
      <motion.div
        {...fadeUp()}
        className="relative h-105 w-full overflow-hidden rounded-[28px] md:h-160"
      >
        <Image
          src={academyHero}
          alt={t("Pages.Home.academy.imageAlt")}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          placeholder="blur"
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

        <ul>
          {courses.slice(0, HOME_COURSE_COUNT).map((course) => (
            <li
              key={course.id}
              className="border-b border-ink/15 first:border-t"
            >
              <Link
                href={courseHref(course.id)}
                className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5"
              >
                <div className="min-w-0">
                  <h3 className="font-big-shoulders text-[28px] font-semibold leading-tight transition-opacity group-hover:opacity-70 md:text-[34px] rtl:leading-[1.25]">
                    {t(`Pages.Academy.courses.${course.key}.name`)}
                  </h3>
                  <p className="mt-1 text-[14px] text-ink-2">
                    {t("Pages.Home.academy.meta", {
                      weeks: course.durationWeeks,
                      hours: course.totalHours,
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <span className="hidden text-[14px] text-ink-2 sm:block">
                    {t("Pages.Home.academy.installments")}
                  </span>
                  <span className="font-big-shoulders text-[24px] font-semibold text-ember md:text-[28px]">
                    {t("Pages.Home.academy.from", {
                      amount: formatAmount(course.priceAed),
                    })}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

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
