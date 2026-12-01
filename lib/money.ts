// Formats minor units (fils) in the API's currency, amount first as in the
// design, with a thousands separator and always 2 decimals:
// 123450 → "1,234.50 AED" (Arabic: "1,234.50 د.إ."). Latin digits in both
// languages, like the rest of the site's prices.
export function formatMoney(amount: number, currency: string, locale: string) {
  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: locale === "ar" ? "symbol" : "code",
    numberingSystem: "latn",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).formatToParts(amount / 100);
  const symbol = parts.find((part) => part.type === "currency")?.value;
  const number = parts
    .filter((part) => !["currency", "literal"].includes(part.type))
    .map((part) => part.value)
    .join("");
  return symbol ? `${number} ${symbol}` : number;
}
