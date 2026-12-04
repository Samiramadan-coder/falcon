import "server-only";

import { notFound } from "next/navigation";
import { getContentPage } from "@/lib/pages";
import { isLegalSlug } from "@/constants/legal";

// A /legal page by slug: 404s for slugs outside the legal list and for pages
// the API doesn't have or hasn't published.
export async function loadLegalPage(slug: string) {
  if (!isLegalSlug(slug)) notFound();
  return getContentPage(slug);
}
