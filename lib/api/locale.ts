import "server-only";

import { hasLocale } from "next-intl";
import { getLocale } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";

// next-intl's default cookie for the visitor's last locale.
const LOCALE_COOKIE = "NEXT_LOCALE";

// getLocale() reads the `[locale]` root param, which Next doesn't support in
// Route Handlers yet (it throws there). Fall back to the locale cookie, then
// the browser's Accept-Language, then the default locale.
export async function resolveLocale(): Promise<Locale> {
  try {
    return (await getLocale()) as Locale;
  } catch (error) {
    unstable_rethrow(error);
  }

  try {
    const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (hasLocale(routing.locales, fromCookie)) return fromCookie;

    const fromHeader = ((await headers()).get("Accept-Language") ?? "")
      .split(",")
      .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
      .find((code) => hasLocale(routing.locales, code));
    if (fromHeader && hasLocale(routing.locales, fromHeader)) return fromHeader;
  } catch (error) {
    unstable_rethrow(error);
  }

  return routing.defaultLocale;
}
