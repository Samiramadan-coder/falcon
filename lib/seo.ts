import "server-only";

import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSiteConfig } from "@/lib/site-config";

// A page's metadata from the dashboard's seo[key] (title, description and
// sharing image), with `fallback` (ours) for anything it leaves empty. The
// dashboard's title already names the brand, so it skips the layout's
// "%s | Emirates Falcons" template.
export async function dashboardMetadata(
  key: string,
  fallback: Metadata,
): Promise<Metadata> {
  const [locale, config] = await Promise.all([
    getLocale() as Promise<Locale>,
    getSiteConfig(),
  ]);
  const seo = config?.seo?.[key];
  const title = seo?.title?.[locale] || undefined;
  const description =
    seo?.description?.[locale] || fallback.description || undefined;
  const image = seo?.image || undefined;

  return {
    ...fallback,
    ...(title && { title: { absolute: title } }),
    description,
    openGraph: {
      ...fallback.openGraph,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
  };
}
