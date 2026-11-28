import "server-only";

import type { Locale } from "@/i18n/routing";
import { getSiteConfig } from "@/lib/site-config";

export type ActiveAnnouncement = {
  // Changes whenever the text or dates do, so a dismissed announcement comes
  // back once the dashboard posts a new one.
  id: string;
  text: string;
  href: string | null;
  linkLabel: string | null;
  tone: string;
  dismissible: boolean;
};

// djb2: short and stable; only used to tell announcements apart.
function hash(value: string) {
  let h = 5381;
  for (let i = 0; i < value.length; i++) h = (h * 33) ^ value.charCodeAt(i);
  return (h >>> 0).toString(36);
}

// The announcement to show now, or null. The API's `active` is as of when
// the config was generated, so the dates are checked again here.
export async function getActiveAnnouncement(
  locale: Locale,
): Promise<ActiveAnnouncement | null> {
  const announcement = (await getSiteConfig())?.announcement;
  if (!announcement?.enabled || !announcement.active) return null;

  const text = announcement.text[locale]?.trim();
  if (!text) return null;

  const now = Date.now();
  const { starts_at, ends_at } = announcement;
  if (starts_at && Date.parse(starts_at) > now) return null;
  if (ends_at && Date.parse(ends_at) <= now) return null;

  const { link } = announcement;
  const href = typeof link === "string" ? link : (link?.href ?? null);
  const linkLabel =
    link && typeof link === "object" ? (link.label?.[locale] ?? null) : null;

  return {
    id: hash(
      [announcement.text.en, announcement.text.ar, starts_at, ends_at].join(
        "|",
      ),
    ),
    text,
    href: href || null,
    linkLabel,
    tone: announcement.tone,
    dismissible: announcement.dismissible,
  };
}
