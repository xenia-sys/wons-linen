import { isDisplayCurrency, type DisplayCurrency } from "./display-currency.ts";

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
/** The currency that goes with a language when the visitor switches language. */
export function languageCurrency(locale: StoreLanguage): DisplayCurrency {
  return locale === "zh" ? "CNY" : locale === "vi" ? "VND" : "USD";
}
export const languageCookie = "wons_lang";
export const currencyCookie = "wons_currency";

export function storeRegion(country?: string | null, language?: string, currency?: string) {
  const vietnam = country?.trim().toUpperCase() === "VN";
  // Every visitor starts in English; Vietnamese and Chinese are the visitor's choice.
  const locale: StoreLanguage = isStoreLanguage(language) ? language : "en";
  // A saved currency wins. A chosen language brings its currency; otherwise Vietnam sees VND, everyone else USD.
  const display: DisplayCurrency = isDisplayCurrency(currency) ? currency
    : isStoreLanguage(language) ? languageCurrency(locale) : vietnam ? "VND" : "USD";
  return { locale, display };
}
