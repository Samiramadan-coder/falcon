import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getLearning, getLesson } from "@/lib/learning";
import {
  enrollmentHref,
  learnHref,
  lessonHref,
  testHref,
} from "@/constants/academy";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import LessonPlayer from "@/components/learning/lesson-player";
import LessonBlocked from "@/components/learning/lesson-blocked";
import { BackLink } from "@/components/reusable/detail/detail-card";

const lessonIdOf = (value: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) notFound();
  return id;
};

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn/lessons/[lessonId]">): Promise<Metadata> {
  const { reference, lessonId } = await params;
  const [t, locale, learning] = await Promise.all([
    getTranslations("Pages.Learning.lesson"),
    getLocale() as Promise<Locale>,
    getLearning(decodeURIComponent(reference)),
  ]);
  const id = lessonIdOf(lessonId);
  const lesson = learning.modules
    .flatMap((unit) => unit.lessons)
    .find((item) => item.id === id);
  if (!lesson) notFound();

  return { title: t("metaTitle", { lesson: lesson.title[locale] }) };
}

// A lesson of the course. The hub says what comes next (the following lesson,
// else the unit's test); the API says whether this one can be opened, and
// why not: locked, an installment overdue, an enrollment not active.
export default async function LessonPage({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn/lessons/[lessonId]">) {
  const { reference: rawReference, lessonId } = await params;
  const reference = decodeURIComponent(rawReference);
  const id = lessonIdOf(lessonId);
  const [t, learning, result] = await Promise.all([
    getTranslations("Pages.Learning.lesson"),
    getLearning(reference),
    getLesson(reference, id),
  ]);

  const unit = learning.modules.find((item) =>
    item.lessons.some((lesson) => lesson.id === id),
  );
  if (!unit) notFound();
  const index = unit.lessons.findIndex((lesson) => lesson.id === id);
  const following = unit.lessons[index + 1];
  const next = following
    ? { kind: "lesson" as const, href: lessonHref(reference, following.id) }
    : unit.test
      ? { kind: "test" as const, href: testHref(reference, unit.test.id) }
      : { kind: "hub" as const, href: learnHref(reference) };

  return (
    <Container className={accountPageClassName}>
      <div className="flex flex-col gap-6">
        <BackLink href={learnHref(reference)} label={t("back")} />
        {result.ok ? (
          <LessonPlayer
            reference={reference}
            lesson={result.lesson}
            next={next}
          />
        ) : (
          <LessonBlocked
            code={result.code}
            data={result.data}
            message={result.message}
            enrollmentHref={enrollmentHref(reference)}
            hubHref={learnHref(reference)}
          />
        )}
      </div>
    </Container>
  );
}
