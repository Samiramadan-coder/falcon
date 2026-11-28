import "server-only";

import { unstable_rethrow } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import { getSiteConfig, visibleLinks } from "@/lib/site-config";
import { isFeatureEnabled } from "@/lib/site-features";
import type { HomeSection } from "@/types/site-config";

export type HomeButton = { href: string; label: string; style: string };

// A section's content in the current locale. Text fields are undefined when
// the dashboard leaves them empty, so components fall back with `?? ours`.
// `buttons` is undefined for "use ours" and [] for "none left" (every
// button's feature is off).
export type HomeSectionContent = {
  key: string;
  type: HomeSection["type"];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  buttons?: HomeButton[];
  // The dashboard's photo for the section, replacing ours.
  image?: string;
  items: NonNullable<HomeSection["items"]>;
};

// Our order, used while the API is down: every section, with our copy.
const fallbackTypes: HomeSection["type"][] = [
  "hero",
  "quick_booking",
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

// The home page sections to show, in the dashboard's order: hidden ones and
// ones whose feature is off are left out.
export async function getHomeSections(
  locale: Locale,
): Promise<HomeSectionContent[]> {
  const config = await getSiteConfig();
  if (!config?.home_sections?.length) {
    return fallbackTypes.map((type) => ({ key: type, type, items: {} }));
  }

  return config.home_sections
    .filter(
      (section) =>
        section.visible && isFeatureEnabled(config.features, section.feature),
    )
    .map((section) => ({
      key: section.key,
      type: section.type,
      eyebrow: section.eyebrow?.[locale] || undefined,
      title: section.title?.[locale] || undefined,
      subtitle: section.subtitle?.[locale] || undefined,
      buttons: section.buttons
        ? visibleLinks(config, section.buttons).map((button) => ({
            href: button.href,
            label: button.label[locale],
            style: button.style,
          }))
        : undefined,
      image: section.image || undefined,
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
