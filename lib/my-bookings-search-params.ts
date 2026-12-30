import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

// The tabs; each maps to `Pages.MyBookings.tabs.<status>` and is sent to the
// API as ?status=. Upcoming lists the nearest flight first; past (flown,
// cancelled, no-show) the latest first.
export const myBookingStatuses = ["upcoming", "past"] as const;

export type MyBookingStatus = (typeof myBookingStatuses)[number];

// ?status=past&page=2. No `status`, or an unknown value, means upcoming.
// Shared by the page (server) and MyBookingsTabs.
export const myBookingsSearchParams = {
  status: parseAsStringLiteral(myBookingStatuses).withDefault("upcoming"),
  page: parseAsInteger.withDefault(1),
  // A card payment the gateway sent the customer back from.
  checkout: parseAsString,
};

export const loadMyBookingsSearchParams = createLoader(myBookingsSearchParams);

// The tab and page as "?status=…", or "" for the defaults.
export const myBookingsSearch = createSerializer(myBookingsSearchParams);
