import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCorporateCatalog } from "@/lib/corporate";
import { getPortalOverview, getUnassignedCounts } from "@/lib/portal";
import PortalShell from "@/components/business/portal/portal-shell";
import SendVouchers from "@/components/business/portal/send-vouchers";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal.tabs");

  return { title: t("send"), robots: { index: false } };
}

export default async function PortalSendPage() {
  const [catalog, overview] = await Promise.all([
    getCorporateCatalog(),
    getPortalOverview(),
  ]);

  // Nothing to count without a company (its first order creates it).
  const unassigned = overview?.vouchers.unassigned ?? 0;
  const counts = unassigned
    ? await getUnassignedCounts(catalog.products.map(({ key }) => key))
    : {};

  return (
    <PortalShell tab="send">
      <SendVouchers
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
