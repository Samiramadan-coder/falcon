export const aircraftHref = (slug: string) => `/fleet/${slug}`;

// Booking step 1 (details). Members only (PROTECTED_ROUTES).
export const aircraftBookingHref = (slug: string) => `/booking/${slug}/details`;
