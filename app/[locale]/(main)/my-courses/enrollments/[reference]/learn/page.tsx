import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getLearning } from "@/lib/learning";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import LearningHub from "@/components/learning/learning-hub";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn">): Promise<Metadata> {
  const { reference } = await params;
  const [t, locale, learning] = await Promise.all([
    getTranslations("Pages.Learning.hub"),
    getLocale() as Promise<Locale>,
    getLearning(decodeURIComponent(reference)),
  ]);

  return { title: t("metaTitle", { course: learning.course.name[locale] }) };
}

// Signed-in only (/my-courses is in PROTECTED_ROUTES). Unknown enrollments
// 404 in the layout; other failures show error.tsx.
export default async function LearnPage({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn">) {
  const { reference } = await params;
  const learning = await getLearning(decodeURIComponent(reference));

  return (
    <Container className={accountPageClassName}>
      <LearningHub learning={learning} />
    </Container>
  );
}
