import "server-only";

import { unstable_rethrow } from "next/navigation";

// For the layout of a detail page: waits for the page's own (cached) lookup
// before the route's loading.tsx boundary, so an unknown slug is a real 404,
// shown by the not-found.tsx one level up. Any other failure is left to the
// page, which looks it up again and shows its error.tsx.
export async function ensureFound(lookup: Promise<unknown>) {
  try {
    await lookup;
  } catch (error) {
    unstable_rethrow(error);
  }
}
