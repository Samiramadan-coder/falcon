"use client";

import { useLocale } from "next-intl";
import { formatMoney } from "@/lib/money";

// Client wrapper around formatMoney for the current locale.
export function useMoney() {
  const locale = useLocale();

  return (amount: number, currency: string) =>
    formatMoney(amount, currency, locale);
}
