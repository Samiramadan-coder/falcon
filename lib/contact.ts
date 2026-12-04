import "server-only";

import { getFormatter, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSiteConfig } from "@/lib/site-config";
import { getBusinessSettings } from "@/lib/business-settings";
import { openingHoursRows } from "@/lib/opening-hours";
import { fallbackContact } from "@/constants/contact";
import {
  fallbackSocialLinks,
  socialPlatforms,
  type SocialPlatform,
} from "@/constants/layout";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  href: string;
};

const isPlatform = (value: string): value is SocialPlatform =>
  value in socialPlatforms;

// One entry of contact.social. The API sends [] so far, so this accepts the
// likely shapes ({ platform | network, url | href }) and drops anything it
// can't show: no link, or a network we have no icon for.
function toSocialLink(entry: unknown): SocialLink | null {
  if (!entry || typeof entry !== "object") return null;
  const item = entry as Record<string, unknown>;
  const platform = String(item.platform ?? item.network ?? "")
    .trim()
    .toLowerCase();
  const href = String(item.url ?? item.href ?? "").trim();
  if (!isPlatform(platform) || !/^https?:\/\//.test(href)) return null;
  return { platform, label: socialPlatforms[platform], href };
}

// The club's social profiles from the site config, in the dashboard's order.
// Ours stand in while it has none, so the icons never disappear entirely.
export async function getSocialLinks(): Promise<SocialLink[]> {
  const social = (await getSiteConfig())?.contact.social;
  const links = Array.isArray(social)
    ? social.flatMap((entry) => toSocialLink(entry) ?? [])
    : [];
  if (links.length > 0) return links;

  return fallbackSocialLinks.map(({ platform, href }) => ({
    platform,
    label: socialPlatforms[platform],
    href,
  }));
}

export type Contact = {
  // As the dashboard sends it, e.g. "+971543262721".
  phone: string;
  email: string;
  // Localized; null while the API is down, so callers keep their own copy.
  address: string | null;
  links: {
    phone: string;
    email: string;
    // null when the dashboard has no WhatsApp number.
    whatsapp: string | null;
    // Directions; null until the dashboard sets map_url.
    map: string | null;
    // The contact page's embedded map, built from map_url; null until set.
    mapEmbed: string | null;
  };
};

// wa.me takes the number as digits only, without "+" or spaces.
const whatsappHref = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}`;

// What to point an embedded Google map at, read from the dashboard's map_url:
// an embed link as-is; otherwise its pin ("@lat,lng"), search ("q=") or place
// name. Short links (maps.app.goo.gl) carry none of these, so the address
// stands in.
function mapEmbedHref(mapUrl: string, address: string | undefined) {
  let query: string | null = null;
  try {
    const url = new URL(mapUrl);
    if (url.searchParams.get("output") === "embed") return mapUrl;
    if (url.pathname.startsWith("/maps/embed")) return mapUrl;

    const pin = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    const place = url.pathname.match(/\/place\/([^/]+)/);
    query =
      (pin && `${pin[1]},${pin[2]}`) ||
      url.searchParams.get("q") ||
      url.searchParams.get("query") ||
      url.searchParams.get("destination") ||
      (place && decodeURIComponent(place[1].replace(/\+/g, " ")));
  } catch {
    // Not a URL; fall back to the address.
  }

  query ||= address ?? null;
  return query
    ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
    : null;
}

// The opening hours as { days, time } rows in the visitor's language:
// "Saturday to Thursday" / "06:00 to 19:00", then "Friday" / "Closed".
// Built from the business settings, not the site config's contact.hours:
// that is one line of free text that leaves out the closed days.
export async function getOpeningHours() {
  const [t, format, settings] = await Promise.all([
    getTranslations("Pages.Contact.details.openingHours"),
    getFormatter(),
    getBusinessSettings(),
  ]);
  const range = ([from, to]: string[]) =>
    to ? t("range", { from, to }) : from;

  return openingHoursRows(settings.hours, format).map((row) => ({
    days: row.days ? range(row.days) : t("everyDay"),
    time: row.time ? range(row.time) : t("closed"),
  }));
}

// The club's contact details from the site config, with the links built
// from them. Falls back to fallbackContact if the API is down.
export async function getContact(locale: Locale): Promise<Contact> {
  const contact = (await getSiteConfig())?.contact;

  const phone = contact?.phone || fallbackContact.phone;
  const email = contact?.email || fallbackContact.email;
  const whatsapp = contact ? contact.whatsapp : fallbackContact.whatsapp;

  return {
    phone,
    email,
    address: contact?.address[locale] ?? null,
    links: {
      phone: `tel:${phone.replace(/\s/g, "")}`,
      email: `mailto:${email}`,
      whatsapp: whatsapp ? whatsappHref(whatsapp) : null,
      map: contact?.map_url || null,
      mapEmbed: contact?.map_url
        ? mapEmbedHref(contact.map_url, contact.address.en)
        : null,
    },
  };
}
