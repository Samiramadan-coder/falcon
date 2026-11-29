import FeatureGate from "@/components/reusable/feature-gate";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";
import { getBusinessSettings } from "@/lib/business-settings";

// Shows "unavailable" here and on every page below while trialFlights is off.
// The settings feed the opening hours in the heading's perks, which
// loading.tsx and error.tsx (client) render too.
export default async function TrialFlightsLayout({
  children,
}: LayoutProps<"/[locale]/trial-flights">) {
  const settings = await getBusinessSettings();

  return (
    <FeatureGate feature="trialFlights">
      <BusinessSettingsProvider value={settings}>
        {children}
      </BusinessSettingsProvider>
    </FeatureGate>
  );
}
