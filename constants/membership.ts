export const membershipConfig = {
  newFeeAed: 1500,
  renewalFeeAed: 1000,
  // Security clearance and administration fee, paid once on application.
  applicationFeeAed: 200,
  vatRate: 0.05,
} as const;

// Each key maps to `Pages.Membership.steps.items.<key>`.
export const membershipSteps = [
  "admin",
  "medical",
  "pathway",
  "complete",
  "activate",
] as const;

// Each key maps to `Pages.Membership.pathways.items.<key>`.
export const membershipPathways = [
  { key: "full", priceAed: 42050 },
  { key: "long", priceAed: 15175 },
  { key: "short", priceAed: 7475 },
] as const;

// Each key maps to `Pages.Membership.rules.items.<key>`.
export const membershipRules = ["validity", "noGrace", "suspension"] as const;

// Each key maps to `Pages.Membership.faq.items.<key>`.
export const membershipFaq = [
  "trialFlight",
  "validity",
  "expiry",
  "cost",
  "refund",
  "pathway",
  "documents",
] as const;

// Guests sign up first, as on the reference site.
// TODO: send signed-in members to /membership/apply once auth and that page
// exist.
export const membershipApplyHref = "/sign-up";
