import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn, formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import {
  COURSE_TOPICS_PREVIEW,
  courseHref,
  courses,
  type Course,
} from "@/constants/academy";
import CourseTopics from "./course-topics";

const pad = (value: number) => String(value).padStart(2, "0");

// One program: image on one side, details on the other, alternating sides on
// large screens.
export default async function CourseRow({
  course,
  index,
}: {
  course: Course;
  index: number;
}) {
  const t = await getTranslations();
  const prefix = `Pages.Academy.courses.${course.key}` as const;
  const href = courseHref(course.id);
  const name = t(`${prefix}.name`);
  const topics = (list: "theory" | "practical") =>
    (t.raw(`${prefix}.${list}`) as string[]).slice(0, COURSE_TOPICS_PREVIEW);

  return (
    <article className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-4.5 end-0 select-none font-big-shoulders text-[150px] font-black leading-none text-primary/5"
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
          className="group relative block min-h-65 shrink-0 overflow-hidden rounded-2xl lg:basis-[42%]"
        >
          <Image
            src={course.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 460px, 100vw"
            placeholder="blur"
            className="object-cover transition-transform duration-700 group-hover:scale-106 motion-reduce:transition-none"
          />
          <div className="absolute inset-0 bg-linear-to-b from-transparent from-55% to-background/85" />
          <span className="absolute start-4.5 top-4.5 rounded-2xl border border-primary/45 bg-primary/16 px-3.5 py-1.5 text-[14px] font-semibold text-primary backdrop-blur-sm">
            {t(`${prefix}.category`)}
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[14px] font-semibold text-foreground-2/80">
            {t("Pages.Academy.program", {
              index: pad(index + 1),
              total: pad(courses.length),
            })}
          </p>
          <h2 className="mt-2.5 font-big-shoulders text-[28px] font-extrabold leading-[1.1] lg:text-[38px]">
            <Link href={href} className="hover:text-primary">
              {name}
            </Link>
          </h2>
          <p className="mt-4 max-w-160 text-[15px] font-light leading-relaxed text-foreground-2">
            {t(`${prefix}.overview`)}
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <CourseTopics
              label={t("Pages.Academy.theory")}
              hours={t("Pages.Academy.hours", { count: course.theoryHours })}
              topics={topics("theory")}
            />
            <CourseTopics
              label={t("Pages.Academy.practical")}
              hours={t("Pages.Academy.hours", { count: course.practicalHours })}
              topics={topics("practical")}
            />
          </div>

          <ul className="mt-6 flex flex-wrap gap-2.5 text-[14px] text-foreground/65">
            <li className="rounded-2xl border border-primary/20 bg-primary/8 px-3 py-1.25">
              {t("Pages.Academy.weeks", { count: course.durationWeeks })}
            </li>
            <li className="rounded-2xl border border-primary/20 bg-primary/8 px-3 py-1.25">
              {t("Pages.Academy.totalHours", { count: course.totalHours })}
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-6">
            <p>
              <span className="mb-1 block text-[14px] font-medium text-foreground-2/80">
                {t("Pages.Academy.startingAt")}
              </span>
              <span className="font-big-shoulders text-[30px] font-extrabold text-primary">
                {formatAmount(course.priceAed)}
              </span>
              <span className="ms-2 text-[14px] text-foreground-2/80">
                {t("Pages.Academy.currency")}
              </span>
            </p>
            <Link
              href={href}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-bold text-primary-foreground transition-[filter] hover:brightness-110"
            >
              {t("Pages.Academy.explore")}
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
