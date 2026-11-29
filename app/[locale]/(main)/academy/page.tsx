import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { fadeUp } from "@/lib/motion";
import { getCourses } from "@/lib/academy";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import CourseRow from "@/components/academy/course-row";
import AcademyStats from "@/components/academy/academy-stats";
import AcademyContainer from "@/components/academy/academy-container";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("academy", {
    title: t("Header.academy"),
    description: t("Pages.Academy.description"),
  });
}

export default async function AcademyPage() {
  const t = await getTranslations("Pages.Academy");
  const courses = await getCourses();

  return (
    <AcademyContainer
      stats={courses.length > 0 && <AcademyStats courses={courses} />}
    >
      {courses.length > 0 ? (
        <ol className="flex flex-col divide-y divide-border">
          {courses.map((course, index) => (
            <motion.li
              key={course.id}
              {...fadeUp(0.05)}
              className="py-18 first:pt-0 last:pb-0"
            >
              <CourseRow
                course={course}
                index={index}
                total={courses.length}
                eager={index === 0}
              />
            </motion.li>
          ))}
        </ol>
      ) : (
        <p
          role="status"
          className="rounded-[26px] border border-dashed border-border px-6 py-14 text-center text-[15px] text-foreground-2"
        >
          {t("empty")}
        </p>
      )}
    </AcademyContainer>
  );
}
