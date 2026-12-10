import { test } from "node:test";
import assert from "node:assert/strict";
import policies from "../content/store-policies.json" with { type: "json" };
import { siteUrl, socialProfiles, storeStructuredData } from "../lib/store-identity.ts";

test("structured data names the store and matches the contact details in the policies", () => {
  const [website, store] = storeStructuredData["@graph"];
  assert.equal(website.name, "WONS LINEN");
  assert.equal(website.url, `${siteUrl}/`);
  assert.deepEqual(website.publisher, { "@id": store["@id"] });
  assert.deepEqual(store.sameAs, Object.values(socialProfiles));
  const published = JSON.stringify(policies);
  assert.ok(published.includes(store.address!.streetAddress));
  assert.ok(published.includes(store.email!));
  assert.ok(published.includes(store.telephone!.replace(/^\+84(\d{3})(\d{3})(\d{3})$/, "0$1 $2 $3")));
});
