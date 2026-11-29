import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import GiftBuilder from "@/components/gift/gift-builder";
import FeatureGate from "@/components/reusable/feature-gate";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";
import { getBusinessSettings } from "@/lib/business-settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("gift", { title: t("Header.giftAFlight") });
}

// Gated here, not in a layout, so /gift/redeem keeps its own flag.
export default async function GiftPage() {
  const settings = await getBusinessSettings();

  return (
    <FeatureGate feature="gifts">
      <Container className="max-w-332 mt-21.25 py-10 md:py-15">
        <BusinessSettingsProvider value={settings}>
          <GiftBuilder />
        </BusinessSettingsProvider>
      </Container>
    </FeatureGate>
  );
}
