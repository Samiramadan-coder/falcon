import type { Metadata } from "next";
import { scenicFlightBookingHref } from "@/constants/flights";
import FeatureGate from "@/components/reusable/feature-gate";

// Booking seats on a trial flight (date and seats). Left empty until the
// booking flow is built; signed-out visitors are sent to sign in first
// (PROTECTED_ROUTES). trial-flights/layout.tsx closes it with trialFlights,
// and the gate here with onlineBooking.
export const metadata: Metadata = {
  robots: { index: false },
};

export default async function TrialFlightBookingPage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book">) {
  const { slug } = await params;

  return <FeatureGate href={scenicFlightBookingHref(slug)}>{null}</FeatureGate>;
}
