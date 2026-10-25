import desertSunset from "@/public/images/exp-desert-sunset.png";

// Experience vouchers use the scenic flights in `constants/flights.ts`.
export const giftConfig = {
  amountPresetsAed: [250, 500, 1000],
  minAmountAed: 100,
  maxAmountAed: 10000,
  defaultAmountAed: 500,
  messageMax: 200,
  maxSeats: 8,
  validityMonths: 12,
  // VAT applies to experience vouchers only; value vouchers carry none.
  vatRate: 0.05,
  valueImage: desertSunset,
} as const;
