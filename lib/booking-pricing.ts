import type { Money } from "@/types/fleet";
import type { PilotMode } from "@/lib/validations/booking";

// The price lines for an aircraft booking, in minor units like the API.
// VAT isn't here: the API doesn't send its rate yet, so the summary says it
// is added at review instead of guessing it.
export function getBookingPricing({
  hourlyPrice,
  pilotFeePerHour,
  hours,
  pilot,
}: {
  hourlyPrice: Money;
  pilotFeePerHour: Money;
  hours: number;
  pilot: PilotMode;
}) {
  const flight = hourlyPrice.amount * hours;
  const pilotFee = pilot === "with_pilot" ? pilotFeePerHour.amount * hours : 0;

  return {
    currency: hourlyPrice.currency,
    flight,
    pilotFee,
    subtotal: flight + pilotFee,
  };
}

export type BookingPricing = ReturnType<typeof getBookingPricing>;
