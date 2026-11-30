import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api/client";
import { PATHNAME_HEADER } from "@/lib/auth-routes";
import { closedFeatureFor, featureChecks } from "@/lib/site-features";
import type {
  FeatureKey,
  SiteConfig,
  SiteConfigResponse,
} from "@/types/site-config";

export const SITE_CONFIG_TAG = "site-config";

// Dashboard edits must show within a minute (EFA-73). The first request after
// this expires still gets the old copy while the new one loads in the
// background, so stay well under 60.
const REVALIDATE_SECONDS = 30;

type PlainObject = Record<string, unknown>;

const isPlainObject = (value: unknown): value is PlainObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// `override` laid over `base`: objects merge key by key, anything else
// (arrays included) replaces.
function merge(base: unknown, override: unknown): unknown {
  if (!isPlainObject(base) || !isPlainObject(override)) return override;
  const result: PlainObject = { ...base };
  for (const [key, value] of Object.entries(override)) {
    result[key] = merge(base[key], value);
  }
  return result;
}

// Development only: a local copy of the config to test switches without
// touching the shared staging one. SITE_CONFIG_OVERRIDE names a JSON file
// (relative to the project) holding either only the parts to change, e.g.
// { "features": { "academy": { "enabled": false } } }, or a full copy of the
// response. Read on every request, so edits show on the next reload.
async function readDevOverride(): Promise<PlainObject | null> {
  if (process.env.NODE_ENV === "production") return null;
  const file = process.env.SITE_CONFIG_OVERRIDE;
  if (!file) return null;

  try {
    const [{ readFile }, { resolve }] = await Promise.all([
      import("node:fs/promises"),
      import("node:path"),
    ]);
    const json: unknown = JSON.parse(
      await readFile(resolve(process.cwd(), file), "utf8"),
    );
    // A saved response ({ success, data }) works as well as its data.
    const data =
      isPlainObject(json) && isPlainObject(json.data) ? json.data : json;
    return isPlainObject(data) ? data : null;
  } catch (error) {
    console.error(
      `[site-config] can't read SITE_CONFIG_OVERRIDE (${file})`,
      error,
    );
    return null;
  }
}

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
export const getSiteConfig = cache(async (): Promise<SiteConfig | null> => {
  const [config, override] = await Promise.all([
    fetchSiteConfig(),
    readDevOverride(),
  ]);
  if (!override) return config;
  if (config) return merge(config, override) as SiteConfig;
  // With the API down only a full copy can stand in.
  return "generated_at" in override ? (override as SiteConfig) : null;
});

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
