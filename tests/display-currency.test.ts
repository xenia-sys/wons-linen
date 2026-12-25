import assert from "node:assert/strict";
import test from "node:test";
import { formatDisplayPrice, parseUsdQuote } from "../lib/display-currency.ts";

test("USD is an estimated display conversion of the VND amount", () => {
  const quote = parseUsdQuote({ base: "USD", quote: "VND", rate: 25000 });
  assert.ok(quote);
  assert.equal(formatDisplayPrice(998750, quote), "≈ $39.95");
  assert.equal(formatDisplayPrice(998750), "VND 998,750");
});

test("invalid or reversed quotes do not produce USD prices", () => {
  for (const quote of [
    null,
    { base: "VND", quote: "USD", rate: 0.00004 },
    { base: "USD", quote: "VND", rate: "25000" },
    { base: "USD", quote: "VND", rate: 0 },
    { base: "USD", quote: "VND", rate: Infinity },
  ]) {
    assert.equal(parseUsdQuote(quote), null);
  }
});

test("CNY is an estimated yuan conversion of the VND amount", async () => {
  const { parseDisplayQuote } = await import("../lib/display-currency.ts");
  const quote = parseDisplayQuote({ base: "CNY", quote: "VND", rate: 3900 }, "CNY");
  assert.ok(quote);
  assert.equal(formatDisplayPrice(1_287_000, quote), "≈ ¥330.00");
  assert.equal(parseDisplayQuote({ base: "CNY", quote: "VND", rate: 3900 }, "USD"), null);
  assert.equal(parseUsdQuote({ base: "CNY", quote: "VND", rate: 3900 }), null);
});

test("each language has a matching display currency", async () => {
  const { languageCurrency } = await import("../lib/store-region.ts");
  assert.equal(languageCurrency("zh"), "CNY");
  assert.equal(languageCurrency("vi"), "VND");
  assert.equal(languageCurrency("en"), "USD");
});
