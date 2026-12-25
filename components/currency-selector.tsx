"use client";
import { useDisplayCurrency } from "./display-currency-provider";
import { isStoreLanguage } from "../lib/store-region";
import { isDisplayCurrency } from "../lib/display-currency";

export function LanguageSelector() {
  const { locale, setLanguage, t } = useDisplayCurrency();
  return <div className="currency-picker">
    <select className="currency-select" aria-label={t("Language")} value={locale}
      onChange={event => setLanguage(isStoreLanguage(event.target.value) ? event.target.value : "en")}>
      <option value="vi" lang="vi" aria-label="Tiếng Việt">VI</option>
      <option value="en" lang="en" aria-label="English">EN</option>
      <option value="zh" lang="zh-Hans" aria-label="简体中文">中文</option>
    </select>
  </div>;
}

export function CurrencySelector({ statusId = "display-currency-status" }: { statusId?: string }) {
  const { t, requested, pending, unavailable, choose } = useDisplayCurrency();

  return (
    <div className="currency-picker">
      <select
        className="currency-select"
        aria-label={t("Display currency")}
        aria-describedby={statusId}
        value={requested}
        onChange={(event) => choose(isDisplayCurrency(event.target.value) ? event.target.value : "VND")}
      >
        <option value="VND">VND</option>
        <option value="USD">USD</option>
        <option value="CNY">CNY</option>
      </select>
      <span id={statusId} className="currency-status" role="status">
        {t(pending ? (requested === "CNY" ? "Loading CNY prices…" : "Loading USD prices…") :
          unavailable ? "Exchange rates are temporarily unavailable. Showing VND." : "")}
      </span>
    </div>
  );
}
