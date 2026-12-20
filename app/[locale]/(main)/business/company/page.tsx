import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import { readCallbackUrl, stripLocale } from "@/lib/auth-routes";
import { getMyCompany, isCompanyOwner } from "@/lib/corporate";
import { businessRoutes } from "@/constants/business";
import Container from "@/components/reusable/container";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import BackLink from "@/components/reusable/detail/back-link";
import PageHeading from "@/components/main/page-heading";
import CompanyForm from "@/components/business/company-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.companyDetails");

  return { title: t("title"), robots: { index: false } };
}

// The details on the company's invoices. Signed-in only (PROTECTED_ROUTES).
// ?callbackUrl= brings the customer back to the checkout they came from.
export default async function BusinessCompanyPage({
  searchParams,
}: PageProps<"/[locale]/business/company">) {
  const [t, { callbackUrl }, company, user] = await Promise.all([
    getTranslations("Pages.ForBusiness.companyDetails"),
    searchParams,
    getMyCompany(),
    getCurrentUser(),
  ]);
  const safeUrl = readCallbackUrl(callbackUrl);
  const returnTo = safeUrl && stripLocale(safeUrl);

  return (
    <Container className={accountPageClassName}>
      <div className="flex flex-col gap-6">
        <BackLink
          href={returnTo ?? businessRoutes.orders}
          label={returnTo ? t("back") : t("backToOrders")}
          className="w-fit justify-start font-semibold"
        />
        <PageHeading
          title={t("title")}
          description={t("description")}
          descriptionClassName="text-[15px]"
        />
      </div>

      <div className="mt-8">
        {company ? (
          <CompanyForm
            company={company}
            canEdit={isCompanyOwner(company, user)}
            returnTo={returnTo}
          />
        ) : (
          <AccountEmpty>{t("empty")}</AccountEmpty>
        )}
      </div>
    </Container>
  );
}
