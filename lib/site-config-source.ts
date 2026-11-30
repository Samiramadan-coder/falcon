import type { SiteConfig, SiteConfigResponse } from "@/types/site-config";

// Shared by lib/site-config.ts and proxy.ts, so it must stay free of
// server-only imports.

// Dashboard edits must show within a minute (EFA-73). The first request after
// this expires still gets the old copy while the new one loads in the
// background, so stay well under 60.
export const REVALIDATE_SECONDS = 30;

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

// The config with the development override laid over it, if there is one.
export async function withDevOverride(
  load: Promise<SiteConfig | null>,
): Promise<SiteConfig | null> {
  const [config, override] = await Promise.all([load, readDevOverride()]);
  if (!override) return config;
  if (config) return merge(config, override) as SiteConfig;
  // With the API down only a full copy can stand in.
  return "generated_at" in override ? (override as SiteConfig) : null;
}

// --- For proxy.ts -----------------------------------------------------------
// The proxy can't use lib/site-config.ts (server-only, and the Data Cache
// isn't there), so it keeps its own copy of the switches for as long as the
// pages do.

const PROXY_TIMEOUT_MS = 3_000;

let cached: {
  features: SiteConfig["features"] | null;
  expires: number;
} | null = null;
let pending: Promise<SiteConfig["features"] | null> | null = null;

async function fetchFeatures(): Promise<SiteConfig["features"] | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) return null;

  try {
    const url = new URL(
      "v1/site-config",
      baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`,
    );
    url.searchParams.set("channel", "web");
    const response = await fetch(url, {
      headers: { Accept: "application/json", "Accept-Language": "en" },
      signal: AbortSignal.timeout(PROXY_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { data } = (await response.json()) as SiteConfigResponse;
    return data?.features ?? null;
  } catch (error) {
    console.error("[site-config] proxy failed to load the switches", error);
    return null;
  }
}

// The feature switches, or null if the API can't be reached (every feature
// then counts as on, as on the pages).
export async function getProxyFeatures(): Promise<
  SiteConfig["features"] | null
> {
  // The dev override is read fresh each time, like on the pages.
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.SITE_CONFIG_OVERRIDE
  ) {
    const config = await withDevOverride(
      fetchFeatures().then((features) =>
        features ? ({ features } as SiteConfig) : null,
      ),
    );
    return config?.features ?? null;
  }

  if (cached && cached.expires > Date.now()) return cached.features;
  pending ??= fetchFeatures().finally(() => {
    pending = null;
  });
  const features = await pending;
  // A failed load is retried on the next request rather than cached.
  if (features) {
    cached = { features, expires: Date.now() + REVALIDATE_SECONDS * 1000 };
  }
  return features;
}
