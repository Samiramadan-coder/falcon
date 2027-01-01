import type { RequestOptions } from "./client";

// Options for the public lists (fleet, trial routes, courses, events), which
// the API sends the same to everyone and with both languages in each text.
// Skipping the auth cookie and pinning the locale gives one shared Data Cache
// entry, so a page doesn't wait for the API on every visit. Dashboard edits
// show within a minute, as with the site config (EFA-73).
export const publicCache = {
  auth: false,
  locale: "en",
  next: { revalidate: 30 },
} satisfies RequestOptions;
