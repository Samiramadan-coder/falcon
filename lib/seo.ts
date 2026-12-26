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

// A page with only our own texts (no seo entry in the dashboard), also as Open
// Graph so a shared link shows them.
export const pageMetadata = (title: string, description: string): Metadata => ({
  title,
  description,
  openGraph: { title, description },
});

// A detail page's metadata (aircraft, route, course, event): its name and
// description, also as Open Graph, and its first image as the sharing image
// when it has one, so a shared link shows the item rather than nothing.
export function itemMetadata(
  item: {
    name: Record<Locale, string>;
    description: Record<Locale, string>;
    images: { url: string; sort_order: number }[];
  },
  locale: Locale,
): Metadata {
  const title = item.name[locale];
  const description = item.description[locale] || undefined;
  const image = item.images.toSorted((a, b) => a.sort_order - b.sort_order)[0]
    ?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
  };
}
