import type { Metadata } from "next";

// Booking step 1 (date, duration, add-ons). Left empty until EFA-33 builds the
// flow; signed-out visitors are sent to sign in first (PROTECTED_ROUTES).
export const metadata: Metadata = {
  robots: { index: false },
};

export default function BookingDetailsPage() {
  return null;
}
