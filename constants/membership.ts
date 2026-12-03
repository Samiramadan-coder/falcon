// The fees and VAT come from the dashboard (BusinessSettings.membership /
// .tax).

// Each key maps to `Pages.Membership.steps.items.<key>`.
export const membershipSteps = [
  "admin",
  "medical",
  "pathway",
  "complete",
  "activate",
] as const;

// Each key maps to `Pages.Membership.pathways.items.<key>`.
// `code` is the API's name for it (POST /v1/membership/apply's `pathway`).
export const membershipPathways = [
  { key: "full", code: "full_course", priceAed: 42050 },
  { key: "long", code: "long_conversion", priceAed: 15175 },
  { key: "short", code: "short_conversion", priceAed: 7475 },
] as const;

// Each key maps to `Pages.Membership.rules.items.<key>`.
export const membershipRules = ["validity", "noGrace", "suspension"] as const;

// Protected (lib/auth-routes.ts): guests sign in first and come back here.
export const membershipApplyHref = "/membership/apply";

// The application form's options. Each key maps to
// `Pages.Membership.application.options.<group>.<key>`.
export const licenceAuthorities = ["gcaa", "faa", "easa"] as const;
export const licenceTypes = ["lsa", "ppl", "cpl", "atpl"] as const;
export const aircraftCategories = [
  "lightSport",
  "gyrocopter",
  "paramotor",
] as const;
export const identityDocumentTypes = ["emiratesId", "passport"] as const;

export type LicenceAuthority = (typeof licenceAuthorities)[number];
export type LicenceType = (typeof licenceTypes)[number];
export type AircraftCategory = (typeof aircraftCategories)[number];
export type IdentityDocumentType = (typeof identityDocumentTypes)[number];
export type MembershipPathway = (typeof membershipPathways)[number]["key"];

// The pathway suggested from the answers; administration assigns the final
// one after reviewing the documents.
export function suggestPathway(
  hasLicence: boolean,
  types: readonly LicenceType[],
): MembershipPathway {
  if (!hasLicence) return "full";
  return types.includes("lsa") ? "short" : "long";
}
