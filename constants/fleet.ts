import { aircraftBookingBase, bookingStepHref } from "@/constants/booking";

export const aircraftHref = (slug: string) => `/fleet/${slug}`;

// Booking step 1 (details). Members only (PROTECTED_ROUTES).
export const aircraftBookingHref = (slug: string) =>
  bookingStepHref(aircraftBookingBase(slug), "details");
