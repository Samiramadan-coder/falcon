import "server-only";

import type { Locale } from "@/i18n/routing";
import { getFeatures, getSiteConfig } from "@/lib/site-config";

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

// The club's clock: UTC+4 all year (the UAE has no daylight saving).
const DUBAI_OFFSET = "+04:00";

// An announcement date as a timestamp. Dates without an offset are read on
// the club's clock, not the server's: "2026-12-01 09:00" is 09:00 in Dubai,
// and a bare "2026-12-01" is that day's midnight there.
export function parseDubaiTime(value: string) {
  const trimmed = value.trim();
  if (/(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed)) return Date.parse(trimmed);
  const iso = trimmed.includes(" ") ? trimmed.replace(" ", "T") : trimmed;
  return Date.parse(
    /^\d{4}-\d{2}-\d{2}$/.test(iso)
      ? `${iso}T00:00:00${DUBAI_OFFSET}`
      : `${iso}${DUBAI_OFFSET}`,
  );
}

// The announcement to show now, or null: switched on and inside its dates.
// The dates are checked here rather than trusting the API's `active`, which
// is only as fresh as the config, so the bar starts and ends on time.
export async function getActiveAnnouncement(
  locale: Locale,
): Promise<ActiveAnnouncement | null> {
  const [config, { isHrefOn }] = await Promise.all([
    getSiteConfig(),
    getFeatures(),
  ]);
  const announcement = config?.announcement;
  if (!announcement?.enabled) return null;

  const text = announcement.text[locale]?.trim();
  if (!text) return null;

  const now = Date.now();
  const { starts_at, ends_at } = announcement;
  if (starts_at && parseDubaiTime(starts_at) > now) return null;
  if (ends_at && parseDubaiTime(ends_at) <= now) return null;

  const { link } = announcement;
  const linkHref = typeof link === "string" ? link : (link?.href ?? null);
  // A link to a page that is switched off goes; the text stays.
  const href = linkHref && isHrefOn(linkHref) ? linkHref : null;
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
