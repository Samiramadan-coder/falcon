import { createLoader, parseAsString } from "nuqs/server";

// ?package= starts from a ready package; ?quote= orders at a quote's prices
// (checkout only).
export const loadBusinessSearchParams = createLoader({
  package: parseAsString,
  quote: parseAsString,
});
