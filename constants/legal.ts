// The content pages served under /legal/[slug] from GET /v1/pages/{slug}, in
// the order they're listed. The slugs match the dashboard's footer links
// (/legal/terms...).
export const legalSlugs = [
  "terms",
  "privacy",
  "cancellation",
  "waiver",
] as const;

export type LegalSlug = (typeof legalSlugs)[number];

export function isLegalSlug(slug: string): slug is LegalSlug {
  return (legalSlugs as readonly string[]).includes(slug);
}
