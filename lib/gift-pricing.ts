import { giftConfig } from "@/constants/gift";
import { getScenicFlight } from "@/constants/flights";
import type { GiftValues } from "@/lib/validations/gift";

const roundAed = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function getGiftPricing(
  values: Pick<GiftValues, "type" | "amountAed" | "flightKey" | "seats">,
) {
  if (values.type === "value") {
    const amount = values.amountAed || 0;
    return { unitAed: amount, subtotal: amount, vat: 0, total: amount };
  }

  const unitAed = getScenicFlight(values.flightKey).pricePerSeatAed;
  const subtotal = unitAed * values.seats;
  const vat = roundAed(subtotal * giftConfig.vatRate);

  return { unitAed, subtotal, vat, total: roundAed(subtotal + vat) };
}
