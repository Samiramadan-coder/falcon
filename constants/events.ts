// Event times are shown on the club's clock, wherever the server runs.
export const EVENT_TIME_ZONE = "Asia/Dubai";

// The event detail page; the API also takes the numeric id.
export const eventHref = (slug: string) => `/events/${slug}`;

// The customer's tickets, or one registration's page with its tickets.
export const ticketsHref = (reference?: string) =>
  reference ? `/tickets/${encodeURIComponent(reference)}` : "/tickets";
