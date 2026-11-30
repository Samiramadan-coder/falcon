import FeatureGate from "@/components/reusable/feature-gate";
import BusinessSettingsProvider from "@/components/reusable/business-settings-provider";
import BookingHoldRelease from "@/components/booking/booking-hold-release";
import { getBusinessSettings } from "@/lib/business-settings";
import { aircraftBookingBase } from "@/constants/booking";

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
    <FeatureGate href="/booking">
      <BusinessSettingsProvider value={settings}>
        <BookingHoldRelease basePath={aircraftBookingBase(slug)} />
        {children}
      </BusinessSettingsProvider>
    </FeatureGate>
  );
}
