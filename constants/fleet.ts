export const aircraftHref = (slug: string) => `/fleet/${slug}`;

// Members only (PROTECTED_ROUTES). The page is empty until EFA-33.
export const aircraftBookingHref = (slug: string) => `/booking/${slug}/details`;
