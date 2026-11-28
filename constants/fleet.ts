export const aircraftHref = (slug: string) => `/fleet/${slug}`;

// TODO: the booking flow is not built yet, so this link 404s for now.
export const aircraftBookingHref = (slug: string) => `/booking/${slug}/details`;
