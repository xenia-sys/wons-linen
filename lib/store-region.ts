import type { DisplayCurrency } from "./display-currency.ts";

export type StoreLanguage = "vi" | "en";
export const languageCookie = "wons_lang";
export const currencyCookie = "wons_currency";

export function storeRegion(country?: string | null, language?: string, currency?: string) {
  const vietnam = country?.trim().toUpperCase() === "VN";
  const locale: StoreLanguage = language === "vi" || language === "en" ? language : vietnam ? "vi" : "en";
  const display: DisplayCurrency = currency === "VND" || currency === "USD" ? currency : vietnam ? "VND" : "USD";
  return { locale, display };
}
