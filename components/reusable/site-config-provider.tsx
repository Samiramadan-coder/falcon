"use client";

import { useLocale } from "next-intl";
import { createContext, useContext } from "react";
import type { Locale } from "@/i18n/routing";
import { isFeatureEnabled } from "@/lib/site-features";
import type {
  FeatureKey,
  PageHeaderKey,
  SiteConfig,
} from "@/types/site-config";

// The slice of the site config client components need. Server components
// call getSiteConfig() directly instead.
export type ClientSiteConfig = Pick<
  SiteConfig,
  "features" | "contact" | "page_headers"
>;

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

// A page heading from the dashboard in the current locale. Each field is
// undefined when the dashboard leaves it empty, so `?? ours` falls back.
export function usePageHeader(key: PageHeaderKey) {
  const locale = useLocale() as Locale;
  const header = useSiteConfig()?.page_headers?.[key];

  return {
    eyebrow: header?.eyebrow?.[locale] || undefined,
    title: header?.title?.[locale] || undefined,
    subtitle: header?.subtitle?.[locale] || undefined,
    image: header?.image || undefined,
  };
}
