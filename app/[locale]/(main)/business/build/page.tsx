import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCorporateCatalog } from "@/lib/corporate";
import Container from "@/components/reusable/container";
import PackageBuilder from "@/components/business/build/package-builder";
import type { CorporateOrderInput } from "@/types/corporate";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.build");

  return { title: t("title") };
}

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

// Design a corporate voucher package: quantities, validity, logo and delivery,
// with the server's price beside it. ?package= starts from one of the ready
// packages; otherwise the builder picks up the saved draft. The business flag
// closes it through the layout.
export default async function BusinessBuildPage({
  searchParams,
}: PageProps<"/[locale]/business/build">) {
  const query = await searchParams;
  const packageKey = first(query.package);
  const catalog = await getCorporateCatalog();

  const pkg = packageKey
    ? catalog.packages.find((item) => item.key === packageKey)
    : undefined;
  const seed: CorporateOrderInput | null = pkg
    ? {
        lines: pkg.lines,
        validity_months: catalog.default_validity_months,
        logo: false,
        delivery: "email",
      }
    : null;

  return (
    <Container className="max-w-332 mt-21.25 px-5 py-10 md:px-14 md:py-15">
      <PackageBuilder catalog={catalog} seed={seed} />
    </Container>
  );
}
