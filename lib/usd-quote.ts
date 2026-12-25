import { parseUsdQuote } from "./display-currency";

export async function getUsdQuote() {
  try {
    const response = await fetch("https://api.frankfurter.dev/v2/rate/USD/VND", {
      next: { revalidate: 60 * 60 * 6 },
      signal: AbortSignal.timeout(3500),
    });
    return response.ok ? parseUsdQuote(await response.json()) : null;
  } catch {
    return null;
  }
}
