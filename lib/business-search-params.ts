import {
  createLoader,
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
