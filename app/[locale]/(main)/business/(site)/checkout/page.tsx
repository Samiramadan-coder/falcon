import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadBusinessSearchParams } from "@/lib/business-search-params";
import { getCurrentUser } from "@/lib/api/sessions";
import {
  findMyQuote,
  getCorporateCatalog,
  getMyCompany,
  isCompanyOwner,
} from "@/lib/corporate";
import { packageOrderInput } from "@/lib/corporate-order";
import { businessRoutes } from "@/constants/business";
import Container from "@/components/reusable/container";
import BusinessCheckout from "@/components/business/checkout/business-checkout";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.checkout");

  return { title: t("title") };
}

// Company details, payment method and terms for a corporate order, on the
// lines from ?package=, the package builder's draft, or ?quote=. Anyone can
// look and ask for a quote; placing the order asks to sign in. The business
// flag closes it through the layout.
export default async function BusinessCheckoutPage({
  searchParams,
}: PageProps<"/[locale]/business/checkout">) {
  const { package: packageKey, quote: quoteNumber } =
    await loadBusinessSearchParams(searchParams);

  const [catalog, user] = await Promise.all([
    getCorporateCatalog(),
    getCurrentUser(),
  ]);
  const [company, serverQuote] = await Promise.all([
    user ? getMyCompany() : null,
    user && quoteNumber ? findMyQuote(quoteNumber) : null,
  ]);

  const returnTo = quoteNumber
    ? businessRoutes.checkoutQuote(quoteNumber)
    : packageKey
      ? businessRoutes.checkoutPackage(packageKey)
      : businessRoutes.checkout;

  return (
    <Container className="max-w-332 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <BusinessCheckout
        catalog={catalog}
        company={company}
        canEditCompany={isCompanyOwner(company, user)}
        user={
          user
            ? { name: user.name, email: user.email, mobile: user.mobile }
            : null
        }
        seed={quoteNumber ? null : packageOrderInput(catalog, packageKey)}
        quoteNumber={quoteNumber}
        serverQuote={serverQuote}
        returnTo={returnTo}
      />
    </Container>
  );
}
