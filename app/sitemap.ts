import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/api/site-url";
import { localePath, routing } from "@/i18n/routing";
import { legalSlugs } from "@/constants/legal";
import { getCourses } from "@/lib/academy";
import { getEvents } from "@/lib/events";
import { getFleet } from "@/lib/fleet";
import { loadForSection } from "@/lib/home-sections";
import { getOptionalContentPage } from "@/lib/pages";
import { getFeatures } from "@/lib/site-config";
import { getTrialRoutes } from "@/lib/trial-routes";

// The public pages that are always there.
const PAGES = [
  "/",
  "/about",
  "/fleet",
  "/trial-flights",
  "/academy",
  "/membership",
  "/events",
  "/gallery",
  "/gift",
  "/gift/redeem",
  "/business",
  "/business/build",
  "/contact",
];

type Item = { slug: string; archived?: boolean; updated_at: string };
type Entry = { path: string; lastModified?: string };

// A list that fails to load is left out: the rest of the sitemap still works.
async function itemPages(
  path: string,
  load: () => Promise<Item[]>,
): Promise<Entry[]> {
  const items = await loadForSection(`sitemap ${path}`, load);
  return (items ?? [])
    .filter(({ archived }) => !archived)
    .map(({ slug, updated_at }) => ({
      path: `${path}/${encodeURIComponent(slug)}`,
      lastModified: updated_at,
    }));
}

// Unpublished pages answer 404, so only the ones the API has.
async function legalPages(): Promise<Entry[]> {
  const pages = await Promise.all(legalSlugs.map(getOptionalContentPage));
  return pages.flatMap((page) =>
    page
      ? [{ path: `/legal/${page.slug}`, lastModified: page.updated_at }]
      : [],
  );
}

// Every public page in each language, with the other languages as alternates.
// Pages whose feature is switched off are left out, like the site's own links.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [origin, { isHrefOn }] = await Promise.all([
    siteOrigin(),
    getFeatures(),
  ]);
  const listed = (path: string, load: () => Promise<Item[]>) =>
    isHrefOn(path) ? itemPages(path, load) : [];

  const items = await Promise.all([
    listed("/fleet", getFleet),
    listed("/trial-flights", getTrialRoutes),
    listed("/academy", getCourses),
    listed("/events", getEvents),
    legalPages(),
  ]);

  return [...PAGES.filter(isHrefOn).map((path) => ({ path })), ...items.flat()]
    .map((entry: Entry) => ({
      ...entry,
      languages: Object.fromEntries(
        routing.locales.map((locale) => [
          locale,
          `${origin}${localePath(locale, entry.path)}`,
        ]),
      ),
    }))
    .flatMap(({ lastModified, languages }) =>
      Object.values(languages).map((url) => ({
        url,
        ...(lastModified && { lastModified }),
        alternates: { languages },
      })),
    );
}
