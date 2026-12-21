import Image from "next/image";
import * as motion from "motion/react-client";
import { ArrowRight, GraduationCap } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { getCourses } from "@/lib/academy";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Course } from "@/types/academy";
import { RELATED_COURSE_COUNT, courseHref } from "@/constants/academy";
import CourseHeading from "./course-heading";

// Other courses, beginner training first: pathway courses need a licence,
// so they only fill in when there aren't enough. Renders nothing when the
// academy has no other course, or when the list fails to load: it's extra,
// so it shouldn't take the course page down with it.
export default async function RelatedCourses({ course }: { course: Course }) {
  const t = await getTranslations("Pages.Academy");
  const locale = (await getLocale()) as Locale;

  let courses: Course[];
  try {
    courses = await getCourses();
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return null;
  }

  const others = courses.filter((other) => other.id !== course.id);
  const related = [
    ...others.filter((other) => other.kind === "training"),
    ...others.filter((other) => other.kind !== "training"),
  ].slice(0, RELATED_COURSE_COUNT);

  if (related.length === 0) return null;

  return (
    <motion.section {...fadeUp()} className="mt-14 border-t border-border pt-6">
      <CourseHeading>{t("detail.related")}</CourseHeading>
      <ul className="mt-5 grid grid-cols-1 gap-5 min-[900px]:grid-cols-2">
        {related.map((other) => {
          const cover = other.images.toSorted(
            (a, b) => a.sort_order - b.sort_order,
          )[0];

          return (
            <li key={other.id}>
              <Link
                href={courseHref(other.slug)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/30"
              >
                <div className="relative flex h-40 items-center justify-center bg-foreground/5">
                  {cover ? (
                    <Image
                      src={cover.url}
                      alt=""
                      fill
                      sizes="(min-width: 900px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  ) : (
                    <GraduationCap
                      className="size-12 text-foreground-2/30"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-background/90"
                  />
                  <h3 className="absolute inset-x-4.5 bottom-3.5 font-big-shoulders text-[19px] font-extrabold text-foreground">
                    {other.name[locale]}
                  </h3>
                </div>
                <div className="flex items-center justify-between gap-3 px-4.5 py-4">
                  <p className="text-[16px] font-bold text-primary">
                    {/* The API sends fils. */}
                    {formatAmount(other.price.amount / 100)}{" "}
                    <span className="text-[14px] font-normal text-muted-foreground">
                      {t("currency")}
                    </span>
                  </p>
                  <span className="inline-flex items-center gap-2 text-[14px] text-foreground-2 transition-colors group-hover:text-foreground">
                    {t("detail.viewCourse")}
                    <ArrowRight
                      className="size-4 rtl:-scale-x-100"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.section>
  );
}
