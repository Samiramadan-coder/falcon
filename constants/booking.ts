// The booking steps, shared by aircraft (/fleet) and trial flights
// (/trial-flights). Open days and the booking window come from the dashboard
// (BusinessSettings.hours / .booking); departure times come from
// GET /v1/availability/aircraft/{key} or /v1/availability/trial-routes/{key}
// (lib/api/availability.ts).

export const NOTES_MAX = 500;

export type BookingStep = "details" | "review" | "payment";

// Where each flow's steps live. Members only (PROTECTED_ROUTES).
export const aircraftBookingBase = (slug: string) => `/booking/${slug}`;
export const trialBookingBase = (slug: string) => `/trial-flights/${slug}/book`;

export const bookingStepHref = (base: string, step: BookingStep) =>
  `${base}/${step}`;
