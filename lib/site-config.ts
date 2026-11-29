import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { isFeatureEnabled } from "@/lib/site-features";
import type {
  FeatureKey,
  SiteConfig,
  SiteConfigResponse,
  SiteLink,
} from "@/types/site-config";

export const SITE_CONFIG_TAG = "site-config";

// Dashboard edits must show within a minute (EFA-73). The first request after
// this expires still gets the old copy while the new one loads in the
// background, so stay well under 60.
const REVALIDATE_SECONDS = 30;

// The site-wide config (nav, footer, contact, feature flags). Public and the
// same in every language (texts come as { en, ar }), so the request skips the
// auth cookie and pins the locale: one shared Data Cache entry for everyone.
// React's cache() dedupes it within a request.
//
// Returns null if the API is down, so the header and footer still render
// instead of taking every page down with them.
export const getSiteConfig = cache(async (): Promise<SiteConfig | null> => {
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
});

// A checker for server components that show or hide parts by feature:
// `const enabled = await getFeatureCheck(); enabled("events")`.
export async function getFeatureCheck() {
  const config = await getSiteConfig();
  return (feature: FeatureKey | null) =>
    isFeatureEnabled(config?.features, feature);
}

// The links whose feature is on.
export function visibleLinks<T extends SiteLink>(
  config: SiteConfig | null,
  links: T[],
): T[] {
  return links.filter((link) =>
    isFeatureEnabled(config?.features, link.feature),
  );
}
