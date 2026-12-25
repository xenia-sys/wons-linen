import type { DisplayCurrency } from "./display-currency.ts";

export type StoreLanguage = "vi" | "en" | "zh";
export const storeLanguages: readonly StoreLanguage[] = ["vi", "en", "zh"];

export function isStoreLanguage(value?: string | null): value is StoreLanguage {
  return storeLanguages.includes(value as StoreLanguage);
}

/** The HTML lang value for each storefront language. */
export function htmlLanguage(locale: StoreLanguage) {
  return locale === "zh" ? "zh-Hans" : locale;
}

/** Policies are published in Vietnamese and English; Chinese visitors read the English text. */
export function policyLanguage(locale: StoreLanguage): "vi" | "en" {
  return locale === "vi" ? "vi" : "en";
}
export const languageCookie = "wons_lang";
export const currencyCookie = "wons_currency";

export function storeRegion(country?: string | null, language?: string, currency?: string) {
  const vietnam = country?.trim().toUpperCase() === "VN";
  // Chinese is chosen by the visitor; country detection picks Vietnamese or English.
  const locale: StoreLanguage = isStoreLanguage(language) ? language : vietnam ? "vi" : "en";
  const display: DisplayCurrency = currency === "VND" || currency === "USD" ? currency : vietnam ? "VND" : "USD";
  return { locale, display };
}
