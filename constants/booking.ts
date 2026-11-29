// Step 1 of booking an aircraft. Open days and the booking window come from
// the dashboard (BusinessSettings.hours / .booking); departure times come
// from GET /v1/availability/aircraft/{key} (lib/api/availability.ts).

export const NOTES_MAX = 500;

export const aircraftBookingDetailsHref = (slug: string) =>
  `/booking/${slug}/details`;

export const aircraftBookingReviewHref = (slug: string) =>
  `/booking/${slug}/review`;

export const aircraftBookingPaymentHref = (slug: string) =>
  `/booking/${slug}/payment`;
