import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PortalOverview from "@/components/business/portal/portal-overview";
import PortalShell from "@/components/business/portal/portal-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal");

  return { title: t("title"), robots: { index: false } };
}

// The company's vouchers and orders at a glance. Signed-in only
// (PROTECTED_ROUTES), like every portal page.
export default function PortalPage() {
  return (
    <PortalShell tab="overview">
      <PortalOverview />
    </PortalShell>
  );
}
