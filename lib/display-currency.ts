import { money } from "./commerce.ts";

export type DisplayCurrency = "VND" | "USD" | "CNY";
export type ForeignCurrency = Exclude<DisplayCurrency, "VND">;
export const displayCurrencies: readonly DisplayCurrency[] = ["VND", "USD", "CNY"];
export const DISPLAY_CURRENCY_KEY = "wons.currency.v1";

export function isDisplayCurrency(value?: string | null): value is DisplayCurrency {
  return displayCurrencies.includes(value as DisplayCurrency);
}

/** How many VND one unit of the display currency is worth. */
export type DisplayQuote = {
  base: ForeignCurrency;
  quote: "VND";
  rate: number;
};

const symbols: Record<ForeignCurrency, string> = { USD: "$", CNY: "¥" };
const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function parseDisplayQuote(value: unknown, expected?: ForeignCurrency): DisplayQuote | null {
  if (!value || typeof value !== "object") return null;
  const { base, quote, rate } = value as Record<string, unknown>;
  if (
    (base !== "USD" && base !== "CNY") || (expected && base !== expected) || quote !== "VND" ||
    typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0
  ) return null;
  return { base, quote, rate };
}

export function parseUsdQuote(value: unknown) {
  return parseDisplayQuote(value, "USD");
}

export function formatDisplayPrice(amountVnd: number, quote?: DisplayQuote | null) {
  return quote ? `≈ ${symbols[quote.base]}${decimal.format(amountVnd / quote.rate)}` : money(amountVnd);
}
