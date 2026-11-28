"use client";

import { createContext, useContext } from "react";
import { isFeatureEnabled } from "@/lib/site-features";
import type { FeatureKey, SiteConfig } from "@/types/site-config";

// The slice of the site config client components need. Server components
// call getSiteConfig() directly instead.
export type ClientSiteConfig = Pick<SiteConfig, "features" | "contact">;

// null while the API is down; the hooks below fall back for you.
const SiteConfigContext = createContext<ClientSiteConfig | null>(null);

export default function SiteConfigProvider({
  value,
  children,
}: {
  value: ClientSiteConfig | null;
  children: React.ReactNode;
}) {
  return <SiteConfigContext value={value}>{children}</SiteConfigContext>;
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

export function useFeature(feature: FeatureKey | null) {
  return isFeatureEnabled(useSiteConfig()?.features, feature);
}
