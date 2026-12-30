import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

// The /tickets tabs; each maps to `Pages.Tickets.tabs.<tab>`. Upcoming and
// past list tickets (GET /me/tickets?when=), registrations every
// registration, cancelled ones too (GET /me/event-registrations).
export const ticketsTabs = ["upcoming", "past", "registrations"] as const;

// ?tab=past&page=2. No `tab`, or an unknown value, means upcoming.
// ?checkout= is a card payment the gateway sent the customer back from.
// Shared by the page (server) and TicketsTabs.
export const ticketsSearchParams = {
  tab: parseAsStringLiteral(ticketsTabs).withDefault("upcoming"),
  page: parseAsInteger.withDefault(1),
  checkout: parseAsString,
};

export const loadTicketsSearchParams = createLoader(ticketsSearchParams);

// The tab and page as "?tab=…", or "" for the defaults.
export const ticketsSearch = createSerializer(ticketsSearchParams);
