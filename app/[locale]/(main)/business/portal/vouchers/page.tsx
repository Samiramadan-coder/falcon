import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadPortalVoucherParams } from "@/lib/business-search-params";
import PortalShell from "@/components/business/portal/portal-shell";
import PortalVouchers from "@/components/business/portal/portal-vouchers";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal.tabs");

  return { title: t("vouchers"), robots: { index: false } };
}

export default async function PortalVouchersPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/vouchers">) {
  const filter = await loadPortalVoucherParams(searchParams);

  return (
    <PortalShell tab="vouchers">
      <PortalVouchers filter={filter} />
    </PortalShell>
  );
}
