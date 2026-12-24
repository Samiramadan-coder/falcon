import { toAed } from "@/lib/business-settings-shared";
import type { GiftValues } from "@/lib/validations/gift";
import type { GiftAircraftOption, GiftRouteOption } from "@/types/gift";

const roundAed = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

// What an experience voucher is for: the picked route or aircraft.
export type GiftItem = {
  route: GiftRouteOption | undefined;
  aircraft: GiftAircraftOption | undefined;
};

// What the buyer will pay, in AED, before the API confirms it. VAT applies to
// experience vouchers only; value vouchers carry none. A trial is priced per
// seat, an hourly voucher per hour (the aircraft plus the pilot's fee). When
// prices already include VAT, the VAT is carved out instead of added.
export function getGiftPricing(
  values: Pick<
    GiftValues,
    "type" | "product" | "amountAed" | "seats" | "hours"
  >,
  { route, aircraft }: GiftItem,
  tax: { vatRate: number; pricesIncludeVat: boolean },
) {
  if (values.type === "value") {
    const amount = values.amountAed || 0;
    return {
      unitAed: amount,
      quantity: 1,
      subtotal: amount,
      vat: 0,
      total: amount,
    };
  }

  const hourly = values.product === "hourly";
  const unitAed = hourly
    ? aircraft
      ? toAed(aircraft.hourlyPrice) + toAed(aircraft.pilotFeePerHour)
      : 0
    : route
      ? toAed(route.seatPrice)
      : 0;
  const quantity = hourly ? values.hours : values.seats;
  const gross = roundAed(unitAed * quantity);

  if (tax.pricesIncludeVat) {
    const vat = roundAed(gross - gross / (1 + tax.vatRate));
    return {
      unitAed,
      quantity,
      subtotal: roundAed(gross - vat),
      vat,
      total: gross,
    };
  }

  const vat = roundAed(gross * tax.vatRate);
  return {
    unitAed,
    quantity,
    subtotal: gross,
    vat,
    total: roundAed(gross + vat),
  };
}
