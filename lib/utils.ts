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

// Whole dirhams without decimals, anything with fils to two places.
export const formatAed = (value: number) =>
  formatAmount(value, Number.isInteger(value) ? 0 : 2);

// Keeps a phone number or an email in one piece inside Arabic text: Unicode
// "left-to-right isolate" … "pop directional isolate".
export const isolateLtr = (text: string) =>
  `${String.fromCodePoint(0x2066)}${text}${String.fromCodePoint(0x2069)}`;
