import type { Money } from "@/types/fleet";
import type { BookingQuote } from "@/types/bookings";
import type { Locale } from "@/i18n/routing";
import type { PilotMode } from "@/lib/validations/booking";
import type { BusinessSettings } from "@/types/business-settings";
import type { SummaryTotals } from "@/components/booking/booking-summary";

// The browser's estimate while the form is filled in, in minor units like
// the API: an aircraft by the hour, or with `seats`, a trial route's seats
// (seats × seat price, as the API prices it). The review step shows the
// server's quote instead (quoteTotals). VAT follows the dashboard: added on
// top, or already inside the prices (then it is only broken out, and the
// total stays the subtotal).
export function getBookingPricing({
  hourlyPrice,
  pilotFeePerHour,
  hours,
  pilot,
  addOns,
  seats,
  tax,
  labels,
}: {
  hourlyPrice: Money;
  pilotFeePerHour: Money;
  hours: number;
  pilot: PilotMode;
  // The picked extras, each charged once per booking.
  addOns: { id: number; name: string; price: Money }[];
  // A trial flight: replaces the flight, the pilot and the add-ons.
  seats?: { price: Money; count: number; label: string };
  tax: BusinessSettings["tax"];
  labels: { flight: string; pilot: string };
}): SummaryTotals {
  const lines = seats
    ? [
        {
          key: "seats",
          label: seats.label,
          amount: seats.price.amount * seats.count,
        },
      ]
    : [
        {
          key: "flight",
          label: labels.flight,
          amount: hourlyPrice.amount * hours,
        },
        ...(pilot === "with_pilot"
          ? [
              {
                key: "pilot",
                label: labels.pilot,
                amount: pilotFeePerHour.amount * hours,
              },
            ]
          : []),
        ...addOns.map(({ id, name, price }) => ({
          key: `add_on:${id}`,
          label: name,
          amount: price.amount,
        })),
      ];
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const rate = tax.vat_rate_percent / 100;
  const vat = Math.round(
    tax.prices_include_vat ? subtotal - subtotal / (1 + rate) : subtotal * rate,
  );

  return {
    currency: seats?.price.currency ?? hourlyPrice.currency,
    lines,
    discount: 0,
    subtotal,
    vatPercent: tax.vat_rate_percent,
    vat,
    total: tax.prices_include_vat ? subtotal : subtotal + vat,
  };
}

// The server's quote in the summary's shape, labels in the page's language.
export const quoteTotals = (
  quote: BookingQuote,
  locale: Locale,
): SummaryTotals => ({
  currency: quote.price.currency,
  lines: quote.price.lines.map((line) => ({
    key: line.key,
    label: line.label[locale],
    amount: line.amount,
  })),
  discount: quote.price.discount,
  subtotal: quote.price.subtotal,
  vatPercent: quote.price.vat_rate_percent,
  vat: quote.price.vat,
  total: quote.price.total,
});
