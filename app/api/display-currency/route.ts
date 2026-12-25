import { getUsdQuote } from "../../../lib/usd-quote";

export async function GET() {
  const quote = await getUsdQuote();
  if (quote) return Response.json(quote, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
  return Response.json({ error: "USD_RATE_UNAVAILABLE" }, { status: 503 });
}
