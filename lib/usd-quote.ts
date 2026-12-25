import { parseDisplayQuote, type ForeignCurrency } from "./display-currency";

export async function getDisplayQuote(currency: ForeignCurrency) {
  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/${currency}/VND`, {
      next: { revalidate: 60 * 60 * 6 },
      signal: AbortSignal.timeout(3500),
    });
    return response.ok ? parseDisplayQuote(await response.json(), currency) : null;
  } catch {
    return null;
  }
}

export function getUsdQuote() {
  return getDisplayQuote("USD");
}
