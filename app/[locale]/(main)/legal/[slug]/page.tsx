import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import { getContentPage } from "@/lib/pages";
import { dashboardMetadata } from "@/lib/seo";
import { isLegalSlug } from "@/constants/legal";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

async function loadPage(slug: string) {
  if (!isLegalSlug(slug)) notFound();
  return getContentPage(slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const page = await loadPage(slug);

  // The dashboard's seo[slug] wins where set; the page's own text otherwise.
  return dashboardMetadata(slug, {
    title: page.title[locale],
    description: page.intro?.[locale] || undefined,
  });
}

export default async function LegalPage({
  params,
}: PageProps<"/[locale]/legal/[slug]">) {
  const { slug } = await params;
  const [t, format, locale, page] = await Promise.all([
    getTranslations("Pages.Legal"),
    getFormatter(),
    getLocale() as Promise<Locale>,
    loadPage(slug),
  ]);

  return (
    <Container className="max-w-200 mt-21.25 flex flex-col gap-10 py-10 md:py-15">
      <PageHeading
        title={page.title[locale]}
        description={page.intro?.[locale]}
        subtitle={
          page.last_updated_on
            ? t("lastUpdated", {
                date: format.dateTime(new Date(page.last_updated_on), {
                  dateStyle: "long",
                }),
              })
            : undefined
        }
      />

      <div className="flex flex-col gap-8">
        {page.sections.map((section) => (
          <section key={section.key}>
            <h2 className="mb-3 font-big-shoulders text-[24px] font-extrabold">
              {section.title[locale]}
            </h2>
            <p className="whitespace-pre-line text-pretty leading-relaxed text-foreground-2">
              {section.body[locale]}
            </p>
          </section>
        ))}
      </div>
    </Container>
  );
}
