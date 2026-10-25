export { cn } from "cn";

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

// Digits stay Latin in both locales, matching the rest of the site.
export const formatAmount = (value: number, fractionDigits = 0) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
