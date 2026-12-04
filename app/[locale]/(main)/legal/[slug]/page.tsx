import type { Metadata } from "next";
import { Fragment } from "react";
import type { Locale } from "@/i18n/routing";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import { Separator } from "@/components/ui/separator";
import { dashboardMetadata } from "@/lib/seo";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { loadLegalPage } from "./load-page";

// An anchor id from the API's section key ("bookings_eligibility" ->
// "bookings-eligibility"), so the "On this page" links stay stable across
// languages. Falls back to the position when the key has nothing usable.
function sectionId(key: string, index: number) {
  const id = key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return id || `section-${index + 1}`;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const page = await loadLegalPage(slug);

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
    loadLegalPage(slug),
  ]);

  const sections = page.sections.map((section, index) => ({
    id: sectionId(section.key, index),
    title: `${index + 1}. ${section.title[locale]}`,
    body: section.body[locale],
  }));

  return (
    <Container className="mt-21.25 flex max-w-280 flex-col gap-10 py-10 md:py-15">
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

      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        {/* The section list beside the text from lg up; below that the
            numbered headings carry the structure on their own. */}
        <nav
          aria-label={t("onThisPage")}
          className="hidden self-start lg:sticky lg:top-28 lg:block"
        >
          <p className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-foreground-2 rtl:tracking-normal">
            {t("onThisPage")}
          </p>
          <ol className="flex flex-col gap-1 border-s border-border">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="-ms-px block border-s border-transparent py-1.5 ps-4 text-[15px] leading-snug text-foreground-2 transition-colors hover:border-primary hover:text-foreground focus-visible:border-primary focus-visible:text-foreground focus-visible:outline-none"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex max-w-200 flex-col gap-8">
          {sections.map((section, index) => (
            <Fragment key={section.id}>
              {index > 0 && <Separator />}
              <section id={section.id} className="scroll-mt-28">
                <h2 className="mb-3 font-big-shoulders text-[24px] font-extrabold">
                  {section.title}
                </h2>
                <p className="whitespace-pre-line text-pretty leading-relaxed text-foreground-2">
                  {section.body}
                </p>
              </section>
            </Fragment>
          ))}
        </div>
      </div>
    </Container>
  );
}
