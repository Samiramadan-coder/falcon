import FeatureGate from "@/components/reusable/feature-gate";

// Booking an aircraft is part of the fleet, so it closes with it while
// hourlyFlights is off.
export default function AircraftBookingLayout({
  children,
}: LayoutProps<"/[locale]/booking/[slug]">) {
  return <FeatureGate feature="hourlyFlights">{children}</FeatureGate>;
}
