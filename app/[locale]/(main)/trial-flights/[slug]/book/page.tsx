import type { Metadata } from "next";

// Booking seats on a trial flight (date and seats). Left empty until the
// booking flow is built; signed-out visitors are sent to sign in first
// (PROTECTED_ROUTES), and trial-flights/layout.tsx closes it with the feature.
export const metadata: Metadata = {
  robots: { index: false },
};

export default function TrialFlightBookingPage() {
  return null;
}
