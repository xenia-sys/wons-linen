"use client";
import { currencyCookie, htmlLanguage, languageCookie, type StoreLanguage } from "../lib/store-region";
import { translateStore } from "../lib/store-messages";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  DISPLAY_CURRENCY_KEY,
  formatDisplayPrice,
  parseUsdQuote,
  type DisplayCurrency,
} from "../lib/display-currency";

export type StoreRegion = {
  locale: StoreLanguage;
  display: DisplayCurrency;
  quote: ReturnType<typeof parseUsdQuote>;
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
  const [quote, setQuote] = useState<ReturnType<typeof parseUsdQuote>>(region.quote);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    try {
      // Migrate the old currency picker once, without persisting auto-detected defaults.
      const previous = localStorage.getItem(DISPLAY_CURRENCY_KEY);
      if (!document.cookie.split("; ").some(c => c.startsWith(currencyCookie + "=")) &&
        (previous === "USD" || previous === "VND")) {
        setRequested(previous);
        remember(currencyCookie, previous);
      }
    } catch {
      // Use request defaults.
    }
  }, []);

  useEffect(() => {
    if (requested !== "USD" || quote) return;
    const controller = new AbortController();

    async function loadQuote() {
      try {
        const response = await fetch("/api/display-currency", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
        });
        const nextQuote = response.ok ? parseUsdQuote(await response.json()) : null;
        if (!nextQuote) throw new Error("USD reference rate unavailable");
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

  const activeQuote = requested === "USD" ? quote : null;

  return (
    <CurrencyContext.Provider value={{
      locale,
      t: source => translateStore(locale, source),
      setLanguage(next) {
        remember(languageCookie, next);
        setLocale(next);
        document.documentElement.lang = htmlLanguage(next);
        router.refresh();
      },
      currency: activeQuote ? "USD" : "VND",
      requested,
      pending: requested === "USD" && !quote,
      unavailable,
      choose(next) {
        setRequested(next);
        setUnavailable(false);
        rememberCurrency(next);
      },
      format: (amountVnd) => requested === "USD" && !activeQuote ? "…" :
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
