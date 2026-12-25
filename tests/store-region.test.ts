import test from "node:test";
import assert from "node:assert/strict";
import { storeRegion } from "../lib/store-region.ts";
import { translateStore } from "../lib/store-messages.ts";

test("country sets storefront language and display currency independently", () => {
  assert.deepEqual(storeRegion("VN"), { locale: "vi", display: "VND" });
  assert.deepEqual(storeRegion("vn"), { locale: "vi", display: "VND" });
  for (const code of ["FR", "US", "SG", null]) {
    assert.deepEqual(storeRegion(code), { locale: "en", display: "USD" });
  }
  assert.deepEqual(storeRegion("VN", "en"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("FR", undefined, "VND"), { locale: "en", display: "VND" });
  assert.deepEqual(storeRegion("US", "vi", "VND"), { locale: "vi", display: "VND" });
  assert.deepEqual(storeRegion("VN", "fr", "EUR"), { locale: "vi", display: "VND" });
});

test("storefront copy follows the selected language and preserves new content", () => {
  assert.equal(translateStore("vi", "Contact"), "Liên hệ");
  assert.equal(translateStore("en", "Contact"), "Contact");
  assert.equal(translateStore("vi", "Shop All"), "Tất cả sản phẩm");
  assert.equal(translateStore("vi", "Custom product"), "Custom product");
});
