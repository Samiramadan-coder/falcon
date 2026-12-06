import "server-only";

import { unstable_rethrow } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import { cache } from "react";
import { api } from "@/lib/api/client";
import { imageUrl } from "@/lib/images";
import { SITE_CONFIG_TAG, getFeatures } from "@/lib/site-config";
import type { FeatureKey, HomeSection } from "@/types/site-config";

export const HOME_CONTENT_TAG = "home-content";

// GET /v1/home-content.
type HomeContentResponse = {
  success: boolean;
  message: string;
  data: { sections: HomeSection[] } | null;
};

// The home page sections from the dashboard. Public and the same in every
// language (texts come as { en, ar }), so the request skips the auth cookie
// and pins the locale: one shared cache entry, like site-config. Null when
// the API is down, so the page falls back to our order and copy.
const getHomeContent = cache(async (): Promise<HomeSection[] | null> => {
  try {
    const { data } = await api.get<HomeContentResponse>("/v1/home-content", {
      query: { channel: "web" },
      auth: false,
      locale: "en",
      // Dashboard edits must show within a minute (EFA-73), as site-config.
      next: { revalidate: 30, tags: [HOME_CONTENT_TAG, SITE_CONFIG_TAG] },
    });
    return data?.sections ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[home-content] failed to load", error);
    return null;
  }
});

export type HomeButton = { href: string; label: string; style: string };

// A section's content in the current locale. Text fields are undefined when
// the dashboard leaves them empty, so components fall back with `?? ours`.
// `buttons` is undefined for "use ours" and [] for "none left" (every
// button's page is switched off). Run ours through onlyOn() too.
export type HomeSectionContent = {
  key: string;
  type: HomeSection["type"];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  buttons?: HomeButton[];
  // The dashboard's photo and backdrop for the section, replacing ours.
  image?: string;
  background?: string;
  items: NonNullable<HomeSection["items"]>;
};

// Our order, used while the API is down: every section, with our copy.
const fallbackTypes: HomeSection["type"][] = [
  "hero",
  "quick_booking",
  "weather",
  "fleet",
  "trial_routes",
  "how_it_works",
  "academy",
  "membership",
  "events",
  "gift_wallet",
  "proof",
  "final_call",
];

// The switch each type closes with, on top of the one the dashboard sets on
// the section (often null). gift_wallet and proof check theirs per part.
const typeFeatures: Partial<Record<HomeSection["type"], FeatureKey>> = {
  quick_booking: "quickBooking",
  weather: "liveWeather",
  fleet: "hourlyFlights",
  trial_routes: "trialFlights",
  academy: "academy",
  membership: "membership",
  events: "events",
};

// The home page sections to show, in the dashboard's order: hidden ones and
// ones whose feature is off are left out.
export async function getHomeSections(
  locale: Locale,
): Promise<HomeSectionContent[]> {
  const [homeSections, { isFeatureOn, onlyOn }] = await Promise.all([
    getHomeContent(),
    getFeatures(),
  ]);
  const typeOn = (type: HomeSection["type"]) =>
    isFeatureOn(typeFeatures[type] ?? null);

  if (!homeSections?.length) {
    return fallbackTypes
      .filter(typeOn)
      .map((type) => ({ key: type, type, items: {} }));
  }

  return homeSections
    .filter(
      (section) =>
        section.visible && isFeatureOn(section.feature) && typeOn(section.type),
    )
    .map((section) => ({
      key: section.key,
      type: section.type,
      eyebrow: section.eyebrow?.[locale] || undefined,
      title: section.title?.[locale] || undefined,
      subtitle: section.subtitle?.[locale] || undefined,
      buttons: section.buttons
        ? onlyOn(section.buttons).map((button) => ({
            href: button.href,
            label: button.label[locale],
            style: button.style,
          }))
        : undefined,
      image: imageUrl(section.image),
      background: imageUrl(section.background),
      items: section.items ?? {},
    }));
}

// `all` narrowed to the dashboard's slugs, in its order; all of them when it
// doesn't pick. Slugs the API doesn't have (retired aircraft...) are skipped.
export function pickBySlug<T extends { slug: string }>(
  all: readonly T[],
  slugs: string[] | undefined,
): T[] {
  if (!slugs?.length) return [...all];
  return slugs.flatMap((slug) => all.filter((item) => item.slug === slug));
}

// Loads a section's cards. If the API fails, only that section drops out
// (null) instead of taking the whole home page down.
export async function loadForSection<T>(
  name: string,
  load: () => Promise<T[]>,
): Promise<T[] | null> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[home] ${name} failed to load`, error);
    return null;
  }
}
