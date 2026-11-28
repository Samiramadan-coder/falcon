import "server-only";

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
      items: section.items ?? {},
    }));
}

// `all` narrowed to the dashboard's slugs, in its order; all of them when it
// doesn't pick. Unknown slugs are skipped.
export function pickBySlug<T extends { id: string }>(
  all: readonly T[],
  slugs: string[] | undefined,
): T[] {
  if (!slugs?.length) return [...all];
  return slugs.flatMap((slug) => all.filter((item) => item.id === slug));
}
