import { matchesRoute, splitLocale } from "@/lib/auth-routes";
import type { FeatureKey, SiteConfig } from "@/types/site-config";

// Shared by the server (lib/site-config.ts) and the client provider, so it
// must stay free of server-only imports.

export type Features = SiteConfig["features"] | null | undefined;

// Features that only make sense while others are on too: Self-Fly is booked
// on the fleet and needs an active membership.
const requires: Partial<Record<FeatureKey, readonly FeatureKey[]>> = {
  selfFly: ["hourlyFlights", "membership"],
};

// Features that would offer something not built yet: they stay off until
// the API sends them switched on.
const offUntilSent: ReadonlySet<FeatureKey> = new Set(["cardPayments"]);

const ownSwitch = (features: Features, key: FeatureKey) =>
  // Other unknown keys and a missing config count as on, so a flag the API
  // doesn't send yet never hides anything.
  features?.[key]?.enabled ?? !offUntilSent.has(key);

export function isFeatureOn(features: Features, key: FeatureKey | null) {
  if (!key) return true;
  return (
    ownSwitch(features, key) &&
    (requires[key] ?? []).every((dep) => ownSwitch(features, dep))
  );
}

// Which features a page needs, most specific route first (the first match
// wins, so /gift/redeem must come before /gift). Paths are without the
// locale and cover their sub-paths; "*" is any one segment. Pages that are
// not built yet are listed too, so links to them hide the same way.
export const routeFeatures: readonly {
  route: string;
  features: readonly FeatureKey[];
}[] = [
  { route: "/booking", features: ["hourlyFlights", "onlineBooking"] },
  { route: "/fleet", features: ["hourlyFlights"] },
  {
    route: "/trial-flights/*/book",
    features: ["trialFlights", "onlineBooking"],
  },
  { route: "/trial-flights", features: ["trialFlights"] },
  { route: "/academy/*/enroll", features: ["academy", "onlineBooking"] },
  { route: "/academy", features: ["academy"] },
  { route: "/membership", features: ["membership"] },
  { route: "/events", features: ["events"] },
  { route: "/gift/redeem", features: ["giftRedeem"] },
  { route: "/gift", features: ["gifts"] },
  { route: "/business", features: ["business"] },
  { route: "/wallet", features: ["wallet"] },
  { route: "/gallery", features: ["gallery"] },
];

// A member's own records stay reachable while the feature that made them is
// off, so nobody loses sight of what they already bought. Checked before
// routeFeatures. TODO: keep in step with the paths as these pages are built.
export const personalRoutes: readonly string[] = [
  "/my-bookings",
  "/tickets",
  "/invoices",
  "/refunds",
  "/my-gifts",
  "/my-courses",
  "/membership/card",
  "/more/documents",
  "/more/certificates",
  "/business/orders",
  "/business/company",
];

// "/ar/gift/redeem?code=1" → "/gift/redeem". null for anything that leaves
// the site (https:, mailto:, tel:) or stays on the page ("#faq").
function sitePath(href: string): string | null {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return splitLocale(path).pathname;
}

// The features a link needs; [] for links no switch can close.
export function featuresForHref(href: string): readonly FeatureKey[] {
  const path = sitePath(href);
  if (!path) return [];
  if (personalRoutes.some((route) => matchesRoute(path, route))) return [];
  return (
    routeFeatures.find(({ route }) => matchesRoute(path, route))?.features ?? []
  );
}

export function isHrefOn(features: Features, href: string) {
  return featuresForHref(href).every((key) => isFeatureOn(features, key));
}

// The switch that closes `href`, for the "unavailable" page; null if it is
// open. A switch that is off because of another one (Self-Fly) reports the
// one that is actually off.
export function closedFeatureFor(
  features: Features,
  href: string,
): FeatureKey | null {
  for (const key of featuresForHref(href)) {
    if (!ownSwitch(features, key)) return key;
    const dep = (requires[key] ?? []).find((d) => !ownSwitch(features, d));
    if (dep) return dep;
  }
  return null;
}

type Gated = { href: string; feature?: FeatureKey | null };

// The checks bound to one config, as returned by getFeatures() on the server
// and useFeatures() on the client.
export function featureChecks(features: Features) {
  return {
    isFeatureOn: (key: FeatureKey | null) => isFeatureOn(features, key),
    isHrefOn: (href: string) => isHrefOn(features, href),
    // The links, buttons and cards whose page is open: their own feature
    // (set in the dashboard) and the one their href maps to.
    onlyOn: <T extends Gated>(items: readonly T[]): T[] =>
      items.filter(
        (item) =>
          isFeatureOn(features, item.feature ?? null) &&
          isHrefOn(features, item.href),
      ),
  };
}

export type FeatureChecks = ReturnType<typeof featureChecks>;
