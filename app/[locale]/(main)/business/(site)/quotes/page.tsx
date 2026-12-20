import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getMyQuotes } from "@/lib/corporate";
import { loadPageSearchParams } from "@/lib/page-search-params";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import Container from "@/components/reusable/container";
import PageNav from "@/components/reusable/page-nav";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import PageHeading from "@/components/main/page-heading";
import QuoteList from "@/components/business/quote-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.quotes");

  return { title: t("title"), robots: { index: false } };
}

// The quotes asked for while signed in. Not in PROTECTED_ROUTES, which would
// also close a guest's quote below (/business/quotes/EFA-Q-…): the API's 401
// sends a guest to sign in and back.
export default async function BusinessQuotesPage({
  searchParams,
}: PageProps<"/[locale]/business/quotes">) {
  const { page } = await loadPageSearchParams(searchParams);
  const [t, quotes] = await Promise.all([
    getTranslations("Pages.ForBusiness.quotes"),
    getMyQuotes(page),
  ]);

  return (
    <Container className={accountPageClassName}>
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />

      <div className="mt-8">
        {quotes.data.length ? (
          <QuoteList quotes={quotes.data} />
        ) : (
          <AccountEmpty
            action={
              <Link
                href={businessRoutes.build}
                className={cn(
                  buttonVariants(),
                  "h-11 rounded-xl px-5 font-semibold",
                )}
              >
                {t("build")}
              </Link>
            }
          >
            {t("empty")}
          </AccountEmpty>
        )}

        <PageNav
          label={t("pagination")}
          page={quotes.meta.current_page}
          lastPage={quotes.meta.last_page}
          href={(target) => `${businessRoutes.quotes}?page=${target}`}
        />
      </div>
    </Container>
  );
}
