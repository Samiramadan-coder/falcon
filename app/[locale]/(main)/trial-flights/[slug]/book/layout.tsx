import FeatureGate from "@/components/reusable/feature-gate";
import BookingHoldRelease from "@/components/booking/booking-hold-release";
import { trialBookingBase } from "@/constants/booking";

// The same three booking steps as an aircraft (/booking/[slug]). Closes
// with onlineBooking here; trial-flights/layout.tsx closes it with
// trialFlights and provides the business settings.
export default async function TrialFlightBookingLayout({
  children,
  params,
}: LayoutProps<"/[locale]/trial-flights/[slug]/book">) {
  const { slug } = await params;
  const basePath = trialBookingBase(slug);

  return (
    <FeatureGate href={basePath}>
      <BookingHoldRelease basePath={basePath} />
      {children}
    </FeatureGate>
  );
}
