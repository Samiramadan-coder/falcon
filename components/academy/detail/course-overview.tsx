import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { rise } from "@/lib/motion";
import { cn, formatAmount } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import type { Course } from "@/types/academy";

// The description, the pathway line for membership courses, and three tiles:
// duration, total hours and price.
export default async function CourseOverview({ course }: { course: Course }) {
  const t = await getTranslations("Pages.Academy");
  const locale = (await getLocale()) as Locale;

  const stats = [
    {
      label: t("detail.duration"),
      value: t("weeks", { count: course.duration_weeks }),
    },
    { label: t("detail.totalHours"), value: String(course.total_hours) },
    {
      label: t("detail.price"),
      // The API sends fils.
      value: `${formatAmount(course.price.amount / 100)} ${t("currency")}`,
      highlight: true,
    },
  ];

  return (
    <motion.section {...rise(0.25)}>
      <p className="text-[16px] font-light leading-[1.75] text-foreground-2">
        {course.description[locale]}
      </p>
      {course.kind === "membership_pathway" && (
        <p className="mt-3.5 text-[14px] font-semibold leading-relaxed text-primary">
          {t("detail.pathway")}
        </p>
      )}

      <dl className="mt-6 flex flex-wrap gap-3.5">
        {stats.map(({ label, value, highlight }) => (
          <div
            key={label}
            className="flex flex-[1_1_140px] flex-col rounded-2xl border border-border bg-card px-4.5 py-4"
          >
            {/* The label comes first for screen readers, last on screen. */}
            <dt className="order-last mt-1 text-[14px] text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                "text-[18px] font-bold",
                highlight ? "text-primary" : "text-foreground",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </motion.section>
  );
}
