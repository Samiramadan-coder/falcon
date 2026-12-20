import { bookingStepHref, trialBookingBase } from "@/constants/booking";

// The scenic flights named in the home page's reviews. Each key maps to
// `ScenicFlights.<key>`.
export type ScenicFlightKey =
  | "sunriseDesert"
  | "desertSunset"
  | "hajarMountains";

export const scenicFlightHref = (slug: string) => `/trial-flights/${slug}`;

// Booking step 1 (details), the same steps as booking an aircraft. Members
// only (PROTECTED_ROUTES).
export const scenicFlightBookingHref = (slug: string) =>
  bookingStepHref(trialBookingBase(slug), "details");
