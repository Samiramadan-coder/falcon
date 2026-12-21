import type { MembershipApplicationValues } from "@/lib/validations/membership";
import type { PathwayPrices } from "@/constants/membership";

export type Values = MembershipApplicationValues;
export type FileKey = "idFile" | "licenceFile";
export type ChoiceOption<V extends string> = { value: V; label: string };

// The security clearance and administration fee, in AED. `vat` is null when
// prices already include it.
export type ApplicationFee = {
  amount: number;
  vat: number | null;
  total: number;
};

// What the suggested pathway card shows: the application fee (VAT
// included) and each pathway's course price before VAT and with it.
export type PathwayPricing = {
  feeLabel: string;
  prices: PathwayPrices;
  vatPercent: number;
};

export const cardClassName =
  "flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5";
export const cardTitleClassName = "text-[15px] font-bold";
export const questionClassName = "text-[14px] font-bold";
export const errorClassName = "text-[13px] text-destructive";
export const fieldLabelClassName = "text-[14px] font-bold text-foreground";
export const primaryButtonClassName =
  "h-auto rounded-2xl px-7 py-3.5 text-[14px] font-semibold hover:brightness-110";
