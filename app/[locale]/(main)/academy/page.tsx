import type { Metadata } from "next";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { courses } from "@/constants/academy";
import Container from "@/components/reusable/container";
import AcademyHero from "@/components/academy/academy-hero";
import CourseRow from "@/components/academy/course-row";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Header.academy"),
    description: t("Pages.Academy.description"),
  };
}

export default function AcademyPage() {
  return (
    <div className="mt-21.25">
      <AcademyHero />

      <Container className="max-w-300 py-20 md:py-24">
        <ol className="flex flex-col divide-y divide-border">
          {courses.map((course, index) => (
            <motion.li
              key={course.id}
              {...fadeUp(0.05)}
              className="py-18 first:pt-0 last:pb-0"
            >
              <CourseRow course={course} index={index} />
            </motion.li>
          ))}
        </ol>
      </Container>
    </div>
  );
}
