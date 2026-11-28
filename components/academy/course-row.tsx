import Image from "next/image";
import { ArrowRight, GraduationCap } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { cn, formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Course } from "@/types/academy";
import { COURSE_TOPICS_PREVIEW, courseHref } from "@/constants/academy";
import CourseTopics from "./course-topics";

const pad = (value: number) => String(value).padStart(2, "0");

// One program: image on one side, details on the other, alternating sides on
// large screens.
export default async function CourseRow({
  course,
  index,
  total,
  eager = false,
}: {
  course: Course;
  index: number;
  total: number;
  // Load the image right away; for the first row, above the fold.
  eager?: boolean;
}) {
  const t = await getTranslations("Pages.Academy");
  const locale = (await getLocale()) as Locale;
  const href = courseHref(course.slug);
  // The cover is the image with the lowest sort_order.
  const cover = course.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  )[0];
  const category =
    course.kind === "membership_pathway"
      ? t("categories.membership_pathway")
      : t(`categories.${course.aircraft_category}`);
  const topics = (type: "theory" | "practical") =>
    course.modules
      .filter((module) => module.type === type)
      .slice(0, COURSE_TOPICS_PREVIEW)
      .map((module) => module.title[locale]);

  return (
    <article className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-4.5 inset-e-0 select-none font-big-shoulders text-[150px] font-black leading-none text-primary/5"
      >
        {pad(index + 1)}
      </span>

      <div
        className={cn(
          "relative flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-14",
          index % 2 === 1 && "lg:flex-row-reverse",
        )}
      >
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="group relative flex min-h-65 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-foreground/5 lg:basis-[42%]"
        >
          {cover ? (
            <Image
              src={cover.url}
              alt=""
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 460px, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-106 motion-reduce:transition-none"
            />
          ) : (
            <GraduationCap
              className="size-14 text-foreground-2/30"
              strokeWidth={1}
            />
          )}
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-55% to-background/85" />
          <span className="absolute inset-s-4.5 top-4.5 rounded-2xl border border-primary/45 bg-primary/16 px-3.5 py-1.5 text-[14px] font-semibold text-primary backdrop-blur-sm">
            {category}
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[14px] font-semibold text-foreground-2/80">
            {t("program", { index: pad(index + 1), total: pad(total) })}
          </p>
          <h2 className="mt-2.5 font-big-shoulders text-[28px] font-extrabold leading-[1.1] lg:text-[38px]">
            <Link href={href} className="hover:text-primary">
              {course.name[locale]}
            </Link>
          </h2>
          <p className="mt-4 max-w-160 text-[15px] font-light leading-relaxed text-foreground-2">
            {course.description[locale]}
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <CourseTopics
              label={t("theory")}
              hours={t("hours", { count: course.theory_hours })}
              topics={topics("theory")}
            />
            <CourseTopics
              label={t("practical")}
              hours={t("hours", { count: course.practical_hours })}
              topics={topics("practical")}
            />
          </div>

          <ul className="mt-6 flex flex-wrap gap-2.5 text-[14px] text-foreground/65">
            <li className="rounded-2xl border border-primary/20 bg-primary/8 px-3 py-1.25">
              {t("weeks", { count: course.duration_weeks })}
            </li>
            <li className="rounded-2xl border border-primary/20 bg-primary/8 px-3 py-1.25">
              {t("totalHours", { count: course.total_hours })}
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-6">
            <p>
              <span className="mb-1 block text-[14px] font-medium text-foreground-2/80">
                {t("startingAt")}
              </span>
              <span className="font-big-shoulders text-[30px] font-extrabold text-primary">
                {/* The API sends fils. */}
                {formatAmount(course.price.amount / 100)}
              </span>
              <span className="ms-2 text-[14px] text-foreground-2/80">
                {t("currency")}
              </span>
            </p>
            <Link
              href={href}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-bold text-primary-foreground transition-[filter] hover:brightness-110"
            >
              {t("explore")}
              <ArrowRight
                className="size-4 rtl:-scale-x-100"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
