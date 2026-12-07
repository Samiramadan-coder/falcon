import "server-only";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

// An absolute URL to a page of this site in the current language, for the
// card gateway's return_url: "/wallet" → "https://host/ar/wallet".
export async function siteUrl(pathname: string) {
  const [requestHeaders, locale] = await Promise.all([headers(), getLocale()]);
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${protocol}://${host}${prefix}${pathname}`;
}
