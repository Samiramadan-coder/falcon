import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import {
  findMyQuote,
  getCorporateCatalog,
  getMyCompany,
} from "@/lib/corporate";
import { businessRoutes } from "@/constants/business";
import Container from "@/components/reusable/container";
import BusinessCheckout from "@/components/business/checkout/business-checkout";
import type { CorporateOrderInput } from "@/types/corporate";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.checkout");

  return { title: t("title") };
}

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

// Company details, payment method and terms for a corporate order, on the
// lines from ?package=, the package builder's draft, or ?quote=. Anyone can
// look and ask for a quote; placing the order asks to sign in. The business
// flag closes it through the layout.
export default async function BusinessCheckoutPage({
  searchParams,
}: PageProps<"/[locale]/business/checkout">) {
  const query = await searchParams;
  const packageKey = first(query.package);
  const quoteNumber = first(query.quote) ?? null;

  const [catalog, user] = await Promise.all([
    getCorporateCatalog(),
    getCurrentUser(),
  ]);
  const [company, serverQuote] = await Promise.all([
    user ? getMyCompany() : null,
    user && quoteNumber ? findMyQuote(quoteNumber) : null,
  ]);

  const pkg = packageKey
    ? catalog.packages.find((item) => item.key === packageKey)
    : undefined;
  const seed: CorporateOrderInput | null =
    pkg && !quoteNumber
      ? {
          lines: pkg.lines,
          validity_months: catalog.default_validity_months,
          logo: false,
          delivery: "email",
        }
      : null;

  const returnTo = quoteNumber
    ? `${businessRoutes.checkout}?quote=${encodeURIComponent(quoteNumber)}`
    : packageKey
      ? `${businessRoutes.checkout}?package=${encodeURIComponent(packageKey)}`
      : businessRoutes.checkout;

  return (
    <Container className="max-w-332 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <BusinessCheckout
        catalog={catalog}
        company={company}
        user={
          user
            ? { name: user.name, email: user.email, mobile: user.mobile }
            : null
        }
        seed={seed}
        quoteNumber={quoteNumber}
        serverQuote={serverQuote}
        returnTo={returnTo}
      />
    </Container>
  );
}
