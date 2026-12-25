"use client";
import { useDisplayCurrency } from "./display-currency-provider";

export function LanguageSelector() {
  const { locale, setLanguage, t } = useDisplayCurrency();
  return <div className="currency-picker">
    <select className="currency-select" aria-label={t("Language")} value={locale}
      onChange={event => setLanguage(event.target.value === "vi" ? "vi" : "en")}>
      <option value="vi" lang="vi" aria-label="Tiếng Việt">VI</option>
      <option value="en" lang="en" aria-label="English">EN</option>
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
        onChange={(event) => choose(event.target.value === "USD" ? "USD" : "VND")}
      >
        <option value="VND">VND</option>
        <option value="USD">USD</option>
      </select>
      <span id={statusId} className="currency-status" role="status">
        {t(pending ? "Loading USD prices…" : unavailable ? "USD prices are temporarily unavailable. Showing VND." : "")}
      </span>
    </div>
  );
}
