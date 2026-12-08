import type { Money } from "@/types/fleet";

// GET /v1/settings doesn't send academy.installment_interval_days yet; the
// API's default.
export const INSTALLMENT_INTERVAL_DAYS = 30;

// A price from the settings or a course, split into before-VAT, VAT and
// total, the way the API bills it.
export function splitVat(
  price: Money,
  vatRatePercent: number,
  pricesIncludeVat: boolean,
): { subtotal: Money; vat: Money; total: Money } {
  const money = (amount: number): Money => ({
    amount,
    currency: price.currency,
  });
  if (pricesIncludeVat) {
    const vat = Math.round(
      price.amount - price.amount / (1 + vatRatePercent / 100),
    );
    return { subtotal: money(price.amount - vat), vat: money(vat), total: price };
  }
  const vat = Math.round((price.amount * vatRatePercent) / 100);
  return {
    subtotal: price,
    vat: money(vat),
    total: money(price.amount + vat),
  };
}

// How many installments a course can be paid in: the course's own limit
// when it allows them, never more than the club's.
export const maxInstallments = (
  course: { installments_allowed: boolean; max_installments: number },
  clubMax: number,
) =>
  course.installments_allowed
    ? Math.max(1, Math.min(course.max_installments, clubMax))
    : 1;
