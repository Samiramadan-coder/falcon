import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadBusinessSearchParams } from "@/lib/business-search-params";
import { pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/api/sessions";
import {
  companyLogoSrc,
  getCorporateCatalog,
  getVisitorCompany,
  isCompanyOwner,
} from "@/lib/corporate";
import { packageOrderInput } from "@/lib/corporate-order";
import Container from "@/components/reusable/container";
import PackageBuilder from "@/components/business/build/package-builder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness");

  return pageMetadata(t("build.title"), t("hero.description"));
}

// Design a corporate voucher package: quantities, validity, logo and delivery,
// with the server's price beside it. ?package= starts from one of the ready
// packages; otherwise the builder picks up the saved draft. The business flag
// closes it through the layout.
export default async function BusinessBuildPage({
  searchParams,
}: PageProps<"/[locale]/business/build">) {
  const [query, catalog, user, company] = await Promise.all([
    loadBusinessSearchParams(searchParams),
    getCorporateCatalog(),
    getCurrentUser(),
    getVisitorCompany(),
  ]);

  return (
    <Container className="max-w-332 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <PackageBuilder
        catalog={catalog}
        seed={packageOrderInput(catalog, query.package)}
        savedLogoSrc={companyLogoSrc(company)}
        canUploadLogo={isCompanyOwner(company, user)}
      />
    </Container>
  );
}
