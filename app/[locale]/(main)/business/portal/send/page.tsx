import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { loadSendParams } from "@/lib/business-search-params";
import { getCorporateCatalog } from "@/lib/corporate";
import { getPortalOverview, getUnassignedCounts } from "@/lib/portal";
import PortalShell from "@/components/business/portal/portal-shell";
import SendVouchers from "@/components/business/portal/send-vouchers";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal.tabs");

  return { title: t("send"), robots: { index: false } };
}

export default async function PortalSendPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/send">) {
  const [{ experience }, catalog, overview] = await Promise.all([
    loadSendParams(searchParams),
    getCorporateCatalog(),
    getPortalOverview(),
  ]);

  // Nothing to count without a company (its first order creates it).
  const unassigned = overview?.vouchers.unassigned ?? 0;
  const counts = unassigned
    ? await getUnassignedCounts(catalog.products.map(({ key }) => key))
    : {};
  // Only one the company still has a free code for.
  const assign = experience && counts[experience] ? experience : undefined;

  return (
    <PortalShell tab="send">
      <SendVouchers
        // Starts over when the link changes, e.g. from Assign to the tab.
        key={assign ?? ""}
        assign={assign}
        products={catalog.products.map(({ key, name }) => ({
          key,
          name,
          unassigned: counts[key] ?? 0,
        }))}
        unassigned={unassigned}
      />
    </PortalShell>
  );
}
