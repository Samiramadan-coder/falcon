"use client";

import { useLocale } from "next-intl";

// Formats minor units (fils) in the API's currency, amount first as in the
// design: 45000 → "450 AED" (Arabic: "450 د.إ."). Latin digits in both
// languages, like the rest of the site's prices.
export function useMoney() {
  const locale = useLocale();

  return (amount: number, currency: string) => {
    const value = amount / 100;
    const parts = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: locale === "ar" ? "symbol" : "code",
      numberingSystem: "latn",
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).formatToParts(value);
    const symbol = parts.find((part) => part.type === "currency")?.value;
    const number = parts
      .filter((part) => !["currency", "literal"].includes(part.type))
      .map((part) => part.value)
      .join("");
    return symbol ? `${number} ${symbol}` : number;
  };
}
