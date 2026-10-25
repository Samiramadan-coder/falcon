import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { BookOpen, Compass, GraduationCap, ShieldCheck } from "lucide-react";
import { drift, rise } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { courses } from "@/constants/academy";
import PageHeading from "@/components/main/page-heading";
import Container from "@/components/reusable/container";
import academyHero from "@/public/images/academy-hero.png";

const hours = courses.map((course) => course.totalHours);

export default async function AcademyHero() {
  const t = await getTranslations();

  const stats = [
    {
      Icon: GraduationCap,
      label: t("Pages.Academy.stats.programs", { count: courses.length }),
    },
    {
      Icon: BookOpen,
      label: t("Pages.Academy.stats.hours", {
        min: Math.min(...hours),
        max: Math.max(...hours),
      }),
    },
    { Icon: ShieldCheck, label: t("Pages.Academy.stats.instructors") },
    {
      Icon: Compass,
      label: t("Pages.Academy.stats.from", {
        price: formatAmount(Math.min(...courses.map((c) => c.priceAed))),
      }),
    },
  ];

  return (
    // Full-bleed: the photo spans the viewport, the content stays on the grid.
    <section className="relative isolate flex h-[64vh] min-h-120 items-center overflow-hidden">
      <motion.div {...drift} className="absolute inset-0 -z-10">
        <Image
          src={academyHero}
          alt=""
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[50%_42%]"
          preload
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-background/55 via-background/40 to-background/95"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background/85 via-background/15 to-background/55 rtl:bg-linear-to-l"
      />

      <Container className="flex max-w-300 flex-col gap-10">
        <PageHeading
          subtitle={t("Pages.Academy.subtitle")}
          title={t("Pages.Academy.title")}
          description={t("Pages.Academy.description")}
          subtitleClassName="flex items-center gap-3.5 before:h-px before:w-10 before:bg-primary"
          titleClassName="max-w-195 text-[44px] font-black md:text-[76px]"
          animated
        />

        <motion.ul
          {...rise(0.4)}
          className="flex max-w-205 flex-wrap gap-4.5 border-t border-primary/25 pt-7 sm:gap-7"
        >
          {stats.map(({ Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <Icon
                className="size-4.5 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap text-[14px] font-medium text-foreground/80">
                {label}
              </span>
            </li>
          ))}
        </motion.ul>
      </Container>
    </section>
  );
}
