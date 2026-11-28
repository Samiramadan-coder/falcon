import type { FeatureKey, SiteConfig } from "@/types/site-config";

// Shared by the server (lib/site-config.ts) and the client provider.
export function isFeatureEnabled(
  features: SiteConfig["features"] | null | undefined,
  feature: FeatureKey | null,
) {
  if (!feature) return true;
  // Unknown keys and a missing config count as enabled, so a flag the API
  // doesn't send yet never hides anything.
  return features?.[feature]?.enabled ?? true;
}
