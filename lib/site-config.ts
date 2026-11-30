import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { PATHNAME_HEADER } from "@/lib/auth-routes";
import { closedFeatureFor, featureChecks } from "@/lib/site-features";
import { REVALIDATE_SECONDS, withDevOverride } from "@/lib/site-config-source";
import type {
  FeatureKey,
  SiteConfig,
  SiteConfigResponse,
} from "@/types/site-config";

export const SITE_CONFIG_TAG = "site-config";

async function fetchSiteConfig(): Promise<SiteConfig | null> {
  try {
    const { data } = await api.get<SiteConfigResponse>("/v1/site-config", {
      // Each channel (web, mobile) gets its own config.
      query: { channel: "web" },
      auth: false,
      locale: "en",
      next: { revalidate: REVALIDATE_SECONDS, tags: [SITE_CONFIG_TAG] },
    });
    return data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[site-config] failed to load", error);
    return null;
  }
}

// The site-wide config (nav, footer, contact, feature flags). Public and the
// same in every language (texts come as { en, ar }), so the request skips the
// auth cookie and pins the locale: one shared Data Cache entry for everyone.
// React's cache() dedupes it within a request.
//
// Returns null if the API is down, so the header and footer still render
// instead of taking every page down with them.
export const getSiteConfig = cache((): Promise<SiteConfig | null> =>
  withDevOverride(fetchSiteConfig()),
);

// The feature checks for server components:
// `const { isFeatureOn, isHrefOn, onlyOn } = await getFeatures();`
export async function getFeatures() {
  return featureChecks((await getSiteConfig())?.features);
}

// The switched-off feature that closes the page being rendered, or null.
// For not-found.tsx, which gets no props: FeatureGate's notFound() lands
// there, and the path (set by proxy.ts) says which feature closed it.
export async function getClosedFeature(): Promise<FeatureKey | null> {
  const [config, requestHeaders] = await Promise.all([
    getSiteConfig(),
    headers(),
  ]);
  const path = requestHeaders.get(PATHNAME_HEADER);
  return path ? closedFeatureFor(config?.features, path) : null;
}
