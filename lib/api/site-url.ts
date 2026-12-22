import "server-only";

import { cookies, headers } from "next/headers";
import { splitLocale } from "@/lib/auth-routes";
import { routing, savedLocale, type Locale } from "@/i18n/routing";

// The language of the page the request comes from. Card checkouts are opened
// from Server Actions, where next-intl's getLocale() throws (it reads the
// [locale] root param, which only exists while a route renders), so this
// reads the page's URL (Referer) instead, then next-intl's locale cookie.
async function requestLocale(requestHeaders: Headers): Promise<Locale> {
  const referer = requestHeaders.get("referer");
  if (referer) {
    try {
      const { pathname } = new URL(referer);
      const first = pathname.split("/")[1];
      if (savedLocale(first)) return splitLocale(pathname).locale;
    } catch {
      // Not a URL: fall through to the cookie.
    }
  }
  const cookie = (await cookies()).get("NEXT_LOCALE")?.value;
  return savedLocale(cookie) ?? routing.defaultLocale;
}

// An absolute URL to a page of this site in the current language, for the
// card gateway's return_url: "/wallet" → "https://host/ar/wallet".
export async function siteUrl(pathname: string) {
  const requestHeaders = await headers();
  const locale = await requestLocale(requestHeaders);
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${protocol}://${host}${prefix}${pathname}`;
}
