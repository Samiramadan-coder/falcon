import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/api/sessions";
import { findMyQuote, getCorporateCatalog } from "@/lib/corporate";
import Container from "@/components/reusable/container";
import QuoteView from "@/components/business/quote-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.quote");

  return { title: t("label"), robots: { index: false } };
}

// A quote, public like the page that asks for one. A signed-in customer's
// quotes are listed by the API; a guest's is kept by their browser.
export default async function BusinessQuotePage({
  params,
}: PageProps<"/[locale]/business/quotes/[number]">) {
  const { number } = await params;
  const [locale, catalog, user] = await Promise.all([
    getLocale() as Promise<Locale>,
    getCorporateCatalog(),
    getCurrentUser(),
  ]);
  const quote = user ? await findMyQuote(number).catch(() => null) : null;

  return (
    <Container className="max-w-240 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <QuoteView
        number={number}
        serverQuote={quote}
        terms={catalog.terms[locale] ?? ""}
      />
    </Container>
  );
}
