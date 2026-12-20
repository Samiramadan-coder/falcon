import { createLoader, parseAsInteger } from "nuqs/server";

// ?page=2, for lists whose only state is the page.
export const loadPageSearchParams = createLoader({
  page: parseAsInteger.withDefault(1),
});
