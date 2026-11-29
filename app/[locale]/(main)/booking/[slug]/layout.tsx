import FeatureGate from "@/components/reusable/feature-gate";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";
import { getBusinessSettings } from "@/lib/business-settings";

// Booking an aircraft is part of the fleet, so it closes with it while
// hourlyFlights is off.
export default async function AircraftBookingLayout({
  children,
}: LayoutProps<"/[locale]/booking/[slug]">) {
  const settings = await getBusinessSettings();

  return (
    <FeatureGate feature="hourlyFlights">
      <BusinessSettingsProvider value={settings}>
        {children}
      </BusinessSettingsProvider>
    </FeatureGate>
  );
}
