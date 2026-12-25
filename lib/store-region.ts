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
  const code = country?.trim().toUpperCase();
  const vietnam = code === "VN";
  const china = code === "CN";
  // Mainland China starts in Chinese; every other visitor, Vietnam included, starts in English.
  const locale: StoreLanguage = isStoreLanguage(language) ? language : china ? "zh" : "en";
  // A saved currency wins. A language brings its currency, except new Vietnam visitors keep VND in English.
  const display: DisplayCurrency = isDisplayCurrency(currency) ? currency
    : !isStoreLanguage(language) && vietnam ? "VND" : languageCurrency(locale);
  return { locale, display };
}
