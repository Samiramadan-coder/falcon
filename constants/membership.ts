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
// `code` is the API's name for it (POST /v1/membership/apply's `pathway`,
// and the `pathway` of its Academy course, which holds the price).
export const membershipPathways = [
  { key: "full", code: "full_course" },
  { key: "long", code: "long_conversion" },
  { key: "short", code: "short_conversion" },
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

export type LicenceType = (typeof licenceTypes)[number];
export type MembershipPathway = (typeof membershipPathways)[number]["key"];

// Each pathway's course price in AED, before VAT and with it; null when the
// API has no course for it.
export type PathwayPrice = { amount: number; total: number };
export type PathwayPrices = Record<MembershipPathway, PathwayPrice | null>;

// The documents keeping an active member off Self-Fly, from the API's
// self_fly.reasons. Each key maps to `Pages.Membership.selfFlyDocuments.<key>`;
// a code the API adds later reads as "other".
const selfFlyDocumentReasons = [
  "personal_document_missing",
  "licence_document_missing",
  "medical_document_missing",
] as const;
export type SelfFlyDocument = (typeof selfFlyDocumentReasons)[number] | "other";

export function selfFlyDocuments(
  reasons: readonly string[],
): SelfFlyDocument[] {
  const keys = reasons
    .filter((reason) => reason !== "membership_not_active")
    .map((reason): SelfFlyDocument =>
      (selfFlyDocumentReasons as readonly string[]).includes(reason)
        ? (reason as SelfFlyDocument)
        : "other",
    );
  return [...new Set(keys)];
}

// The pathway suggested from the answers; administration assigns the final
// one after reviewing the documents.
export function suggestPathway(
  hasLicence: boolean,
  types: readonly LicenceType[],
): MembershipPathway {
  if (!hasLicence) return "full";
  return types.includes("lsa") ? "short" : "long";
}
