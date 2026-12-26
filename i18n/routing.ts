import { hasLocale } from "next-intl";
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];

// "/fleet" → "/ar/fleet"; the default language has no prefix.
export const localePath = (locale: Locale, pathname: string) =>
  locale === routing.defaultLocale
    ? pathname
    : `/${locale}${pathname === "/" ? "" : pathname}`;

const rtlLocales: readonly Locale[] = ["ar"];

// A locale saved on the account (User.language), or undefined if unsupported.
export const savedLocale = (value: unknown): Locale | undefined =>
  typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : undefined;

export function getDirection(locale: Locale) {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}
