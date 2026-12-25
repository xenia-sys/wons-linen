import { getDisplayQuote } from "../../../lib/usd-quote";

export async function GET(request: Request) {
  const currency = new URL(request.url).searchParams.get("currency") === "CNY" ? "CNY" : "USD";
  const quote = await getDisplayQuote(currency);
  if (quote) return Response.json(quote, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
  return Response.json({ error: currency + "_RATE_UNAVAILABLE" }, { status: 503 });
}
