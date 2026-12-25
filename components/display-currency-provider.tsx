"use client";
import { currencyCookie, htmlLanguage, languageCookie, languageCurrency, type StoreLanguage } from "../lib/store-region";
import { translateStore } from "../lib/store-messages";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  DISPLAY_CURRENCY_KEY,
  formatDisplayPrice,
  parseDisplayQuote,
  type DisplayQuote,
  type DisplayCurrency,
} from "../lib/display-currency";

export type StoreRegion = {
  locale: StoreLanguage;
  display: DisplayCurrency;
  quote: DisplayQuote | null;
};

type CurrencyContextValue = {
  locale: StoreLanguage;
  t: (source: string) => string;
  setLanguage: (language: StoreLanguage) => void;
  currency: DisplayCurrency;
  requested: DisplayCurrency;
  pending: boolean;
  unavailable: boolean;
  choose: (currency: DisplayCurrency) => void;
  format: (amountVnd: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function remember(key: string, value: string) {
  try {
    document.cookie = key + "=" + value + "; Path=/; Max-Age=31536000; SameSite=Lax; Secure";
  } catch {
    // In-memory selections still work if cookies are blocked.
  }
}

function rememberCurrency(currency: DisplayCurrency) {
  remember(currencyCookie, currency);
  try {
    localStorage.setItem(DISPLAY_CURRENCY_KEY, currency);
  } catch {
    // The switch still works for this visit when browser storage is blocked.
  }
}

export function DisplayCurrencyProvider({ children, region }: { children: React.ReactNode; region: StoreRegion }) {
  const router = useRouter();
  const [locale, setLocale] = useState(region.locale);
  const [requested, setRequested] = useState<DisplayCurrency>(region.display);
  const [quote, setQuote] = useState<DisplayQuote | null>(region.quote);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    try {
      // Migrate the old currency picker once, without persisting auto-detected defaults.
      const previous = localStorage.getItem(DISPLAY_CURRENCY_KEY);
      if (!document.cookie.split("; ").some(c => c.startsWith(currencyCookie + "=")) &&
        (previous === "USD" || previous === "VND" || previous === "CNY")) {
        setRequested(previous);
        remember(currencyCookie, previous);
      }
    } catch {
      // Use request defaults.
    }
  }, []);

  useEffect(() => {
    if (requested === "VND" || quote?.base === requested) return;
    const currency = requested;
    const controller = new AbortController();

    async function loadQuote() {
      try {
        const response = await fetch("/api/display-currency?currency=" + currency, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
        });
        const nextQuote = response.ok ? parseDisplayQuote(await response.json(), currency) : null;
        if (!nextQuote) throw new Error(currency + " reference rate unavailable");
        if (controller.signal.aborted) return;
        setQuote(nextQuote);

      } catch {
        if (controller.signal.aborted) return;
        setRequested("VND");
        setUnavailable(true);
      }
    }

    void loadQuote();
    return () => controller.abort();
  }, [requested, quote]);

  const activeQuote = requested !== "VND" && quote?.base === requested ? quote : null;

  return (
    <CurrencyContext.Provider value={{
      locale,
      t: source => translateStore(locale, source),
      setLanguage(next) {
        remember(languageCookie, next);
        // Chinese shows yuan; leaving Chinese drops yuan for the new language's currency.
        const currencyForLanguage = next === "zh" || requested === "CNY" ? languageCurrency(next) : null;
        if (currencyForLanguage && currencyForLanguage !== requested) {
          setRequested(currencyForLanguage);
          setUnavailable(false);
          rememberCurrency(currencyForLanguage);
        }
        setLocale(next);
        document.documentElement.lang = htmlLanguage(next);
        router.refresh();
      },
      currency: activeQuote ? activeQuote.base : "VND",
      requested,
      pending: requested !== "VND" && !activeQuote,
      unavailable,
      choose(next) {
        setRequested(next);
        setUnavailable(false);
        rememberCurrency(next);
      },
      format: (amountVnd) => requested !== "VND" && !activeQuote ? "…" :
        locale === "vi" && !activeQuote ? amountVnd.toLocaleString("vi-VN") + " ₫" :
        formatDisplayPrice(amountVnd, activeQuote),
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useDisplayCurrency() {
  const value = useContext(CurrencyContext);
  if (!value) throw new Error("Display currency requires the storefront provider.");
  return value;
}
