import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { isFeatureEnabled } from "@/lib/site-features";
import type {
  SiteConfig,
  SiteConfigResponse,
  SiteLink,
} from "@/types/site-config";

export const SITE_CONFIG_TAG = "site-config";

// Dashboard edits show up within this many seconds.
const REVALIDATE_SECONDS = 300;

// The dashboard still uses older paths for a few pages; point them at the
// routes this app actually has. Drop entries once the API is updated.
const hrefAliases: Record<string, string> = {
  "/gift": "/gift-a-flight",
  "/business": "/for-business",
};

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

// The links whose feature is on, with their hrefs mapped to this app's routes.
export function visibleLinks(config: SiteConfig | null, links: SiteLink[]) {
  return links
    .filter((link) => isFeatureEnabled(config?.features, link.feature))
    .map((link) => ({ ...link, href: hrefAliases[link.href] ?? link.href }));
}
