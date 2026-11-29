import FeatureGate from "@/components/reusable/feature-gate";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";
import BookingHoldRelease from "@/components/booking/booking-hold-release";
import { getBusinessSettings } from "@/lib/business-settings";

// Booking an aircraft is part of the fleet, so it closes with it while
// hourlyFlights is off.
export default async function AircraftBookingLayout({
  children,
  params,
}: LayoutProps<"/[locale]/booking/[slug]">) {
  const [{ slug }, settings] = await Promise.all([
    params,
    getBusinessSettings(),
  ]);

  return (
    <FeatureGate feature="hourlyFlights">
      <BusinessSettingsProvider value={settings}>
        <BookingHoldRelease slug={slug} />
        {children}
      </BusinessSettingsProvider>
    </FeatureGate>
  );
}
