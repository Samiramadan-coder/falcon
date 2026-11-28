import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { BookOpen, Compass, GraduationCap, ShieldCheck } from "lucide-react";
import { rise } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import type { Course } from "@/types/academy";

// The hero's summary row, derived from the courses. Callers skip it when
// there are none, since min/max of an empty list is Infinity.
export default async function AcademyStats({ courses }: { courses: Course[] }) {
  const t = await getTranslations("Pages.Academy.stats");
  const hours = courses.map((course) => course.total_hours);
  // The API sends fils.
  const lowestPrice = Math.min(...courses.map((c) => c.price.amount)) / 100;

  const stats = [
    { Icon: GraduationCap, label: t("programs", { count: courses.length }) },
    {
      Icon: BookOpen,
      label: t("hours", { min: Math.min(...hours), max: Math.max(...hours) }),
    },
    { Icon: ShieldCheck, label: t("instructors") },
    { Icon: Compass, label: t("from", { price: formatAmount(lowestPrice) }) },
  ];

  return (
    <motion.ul
      {...rise(0.1)}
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
  );
}
