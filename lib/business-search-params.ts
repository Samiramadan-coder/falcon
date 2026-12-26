import {
  createLoader,
  createSerializer,
  type inferParserType,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

// ?package= starts from a ready package; ?quote= orders at a quote's prices
// (checkout only).
export const loadBusinessSearchParams = createLoader({
  package: parseAsString,
  quote: parseAsString,
});

export const voucherStatuses = [
  "ready",
  "booked",
  "used",
  "void",
  "expired",
] as const;

// The voucher list of an order: ?status=, ?q= (part of a code) and ?page=.
export const voucherSearchParams = {
  status: parseAsStringLiteral(voucherStatuses),
  q: parseAsString,
  page: parseAsInteger.withDefault(1),
};

export const loadVoucherSearchParams = createLoader(voucherSearchParams);

// "assigned" and "unassigned" split the ready codes; "expiring" are the ready
// ones ending within 30 days.
export const portalVoucherStatuses = [
  "ready",
  "unassigned",
  "assigned",
  "booked",
  "used",
  "expiring",
  "expired",
  "void",
] as const;

// Every code of the company, in the portal: ?q= is part of a code or the
// recipient's name or email.
export const portalVoucherParams = {
  status: parseAsStringLiteral(portalVoucherStatuses),
  q: parseAsString,
  product: parseAsString,
  order: parseAsString,
  page: parseAsInteger.withDefault(1),
};

// ?experience= is the product key of the voucher being assigned.
export const loadSendParams = createLoader({ experience: parseAsString });

export type PortalVoucherFilter = inferParserType<typeof portalVoucherParams>;

export const loadPortalVoucherParams = createLoader(portalVoucherParams);

// The filters as "?status=…", or "" for none.
export const portalVoucherSearch = createSerializer(portalVoucherParams);
