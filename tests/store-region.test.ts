import test from "node:test";
import assert from "node:assert/strict";
import { storeRegion } from "../lib/store-region.ts";
import { translateStore } from "../lib/store-messages.ts";

test("every visitor starts in English; country only sets the starting currency", () => {
  assert.deepEqual(storeRegion("VN"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("vn"), { locale: "en", display: "VND" });
  for (const code of ["FR", "US", "SG", null]) {
    assert.deepEqual(storeRegion(code), { locale: "en", display: "USD" });
  }
  assert.deepEqual(storeRegion("VN", "en"), { locale: "en", display: "USD" });
  assert.deepEqual(storeRegion("VN", "en", "VND"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("FR", undefined, "VND"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("US", "vi", "VND"), { locale: "vi", display: "VND" });
  assert.deepEqual(storeRegion("VN", "fr", "EUR"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("VN", "vi"), { locale: "vi", display: "VND" });
  assert.deepEqual(storeRegion("US", "vi"), { locale: "vi", display: "VND" });
});

test("storefront copy follows the selected language and preserves new content", () => {
  assert.equal(translateStore("vi", "Contact"), "Liên hệ");
  assert.equal(translateStore("en", "Contact"), "Contact");
  assert.equal(translateStore("vi", "Shop All"), "Tất cả sản phẩm");
  assert.equal(translateStore("vi", "Custom product"), "Custom product");
});

test("Chinese starts for mainland China visitors, keeps every storefront phrase and falls back to English policies", async () => {
  const { policyLanguage, htmlLanguage } = await import("../lib/store-region.ts");
  const { chinese } = await import("../lib/store-messages-zh.ts");
  assert.deepEqual(storeRegion("CN"), { locale: "zh", display: "CNY" });
  assert.deepEqual(storeRegion("cn"), { locale: "zh", display: "CNY" });
  assert.deepEqual(storeRegion("CN", "en"), { locale: "en", display: "USD" });
  assert.deepEqual(storeRegion("HK"), { locale: "en", display: "USD" });
  assert.deepEqual(storeRegion("VN", "zh"), { locale: "zh", display: "CNY" });
  assert.deepEqual(storeRegion("VN", "zh", "VND"), { locale: "zh", display: "VND" });
  assert.deepEqual(storeRegion("US", "zh", "USD"), { locale: "zh", display: "USD" });
  assert.equal(translateStore("zh", "Add to bag"), "加入购物袋");
  assert.equal(translateStore("zh", "Linen Palette"), "亚麻色卡");
  assert.equal(translateStore("zh", "Custom product"), "Custom product");
  for (const source of ["Shop All", "Contact", "Terms of Use", "Returns and Refunds Policy", "Privacy Policy"])
    assert.notEqual(translateStore("zh", source), translateStore("vi", source));
  assert.equal(Object.values(chinese).every((text) => text.trim().length > 0), true);
  assert.equal(policyLanguage("zh"), "en");
  assert.equal(policyLanguage("vi"), "vi");
  assert.equal(htmlLanguage("zh"), "zh-Hans");
});
