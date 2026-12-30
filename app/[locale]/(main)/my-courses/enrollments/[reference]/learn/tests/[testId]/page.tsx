import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getLearning, getTestAttempts } from "@/lib/learning";
import { learnHref, lessonHref } from "@/constants/academy";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import { BackLink } from "@/components/reusable/detail/detail-card";
import TestRunner from "@/components/learning/test-runner";

const testIdOf = (value: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) notFound();
  return id;
};

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn/tests/[testId]">): Promise<Metadata> {
  const { reference, testId } = await params;
  const [t, locale, learning] = await Promise.all([
    getTranslations("Pages.Learning.test"),
    getLocale() as Promise<Locale>,
    getLearning(decodeURIComponent(reference)),
  ]);
  const id = testIdOf(testId);
  const test = learning.modules.find((module) => module.test?.id === id)?.test;
  if (!test) notFound();

  return { title: t("metaTitle", { test: test.title[locale] }) };
}

// A module's test. The hub says where it stands (locked, open, running,
// passed, waiting to retake, out of attempts); the runner starts it, shows
// the questions, marks it and reviews the answers.
export default async function TestPage({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn/tests/[testId]">) {
  const { reference: rawReference, testId } = await params;
  const reference = decodeURIComponent(rawReference);
  const id = testIdOf(testId);
  const [t, learning, attempts] = await Promise.all([
    getTranslations("Pages.Learning.test"),
    getLearning(reference),
    getTestAttempts(reference, id),
  ]);

  const index = learning.modules.findIndex((module) => module.test?.id === id);
  const unit = learning.modules[index];
  if (!unit?.test) notFound();

  // After a pass: the first lesson of the next module, else the course.
  const nextLesson = learning.modules
    .slice(index + 1)
    .flatMap((item) => item.lessons)
    .find((lesson) => lesson.status !== "locked");
  const nextHref = nextLesson
    ? lessonHref(reference, nextLesson.id)
    : learnHref(reference);

  return (
    <Container className={accountPageClassName}>
      <div className="flex flex-col gap-6">
        <BackLink href={learnHref(reference)} label={t("back")} />
        <TestRunner
          reference={reference}
          test={unit.test}
          attempts={attempts}
          nextHref={nextHref}
          nextIsLesson={Boolean(nextLesson)}
          hubHref={learnHref(reference)}
        />
      </div>
    </Container>
  );
}
