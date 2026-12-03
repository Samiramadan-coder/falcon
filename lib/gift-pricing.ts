import { toAed } from "@/lib/business-settings-shared";
import type { GiftValues } from "@/lib/validations/gift";
import type { GiftRouteOption } from "@/types/gift";

const roundAed = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

// What the buyer will pay, in AED, before the API confirms it. VAT applies to
// experience vouchers only; value vouchers carry none. When prices already
// include VAT, the VAT is carved out of the seat price instead of added.
export function getGiftPricing(
  values: Pick<GiftValues, "type" | "amountAed" | "seats">,
  route: GiftRouteOption | undefined,
  tax: { vatRate: number; pricesIncludeVat: boolean },
) {
  if (values.type === "value") {
    const amount = values.amountAed || 0;
    return { unitAed: amount, subtotal: amount, vat: 0, total: amount };
  }

  const unitAed = route ? toAed(route.seatPrice) : 0;
  const gross = roundAed(unitAed * values.seats);

  if (tax.pricesIncludeVat) {
    const vat = roundAed(gross - gross / (1 + tax.vatRate));
    return { unitAed, subtotal: roundAed(gross - vat), vat, total: gross };
  }

  const vat = roundAed(gross * tax.vatRate);
  return { unitAed, subtotal: gross, vat, total: roundAed(gross + vat) };
}
