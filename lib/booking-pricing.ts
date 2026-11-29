import type { Money } from "@/types/fleet";
import type { PilotMode } from "@/lib/validations/booking";
import type { BusinessSettings } from "@/types/business-settings";

// The price lines for an aircraft booking, in minor units like the API.
// VAT follows the dashboard: added on top, or already inside the prices
// (then it is only broken out, and the total stays the subtotal).
export function getBookingPricing({
  hourlyPrice,
  pilotFeePerHour,
  hours,
  pilot,
  addOns,
  tax,
}: {
  hourlyPrice: Money;
  pilotFeePerHour: Money;
  hours: number;
  pilot: PilotMode;
  // The picked extras, each charged once per booking.
  addOns: { id: number; name: string; price: Money }[];
  tax: BusinessSettings["tax"];
}) {
  const flight = hourlyPrice.amount * hours;
  const pilotFee = pilot === "with_pilot" ? pilotFeePerHour.amount * hours : 0;
  const extras = addOns.map(({ id, name, price }) => ({
    id,
    name,
    amount: price.amount,
  }));
  const subtotal =
    flight + pilotFee + extras.reduce((sum, extra) => sum + extra.amount, 0);
  const rate = tax.vat_rate_percent / 100;
  const vat = Math.round(
    tax.prices_include_vat ? subtotal - subtotal / (1 + rate) : subtotal * rate,
  );

  return {
    currency: hourlyPrice.currency,
    flight,
    pilotFee,
    extras,
    subtotal,
    vatPercent: tax.vat_rate_percent,
    vat,
    total: tax.prices_include_vat ? subtotal : subtotal + vat,
  };
}

export type BookingPricing = ReturnType<typeof getBookingPricing>;
