"use client";

import { useFormatter } from "next-intl";

// Formats minor units (fils) in the API's currency, e.g. 45000 → "AED 450".
// Latin digits in both languages, like the rest of the site's prices.
export function useMoney() {
  const format = useFormatter();

  return (amount: number, currency: string) => {
    const value = amount / 100;
    return format.number(value, {
      style: "currency",
      currency,
      numberingSystem: "latn",
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    });
  };
}
