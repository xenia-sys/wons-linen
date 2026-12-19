import assert from "node:assert/strict";
import { test } from "node:test";
import { adminNavigation, adminNextPath } from "../lib/admin-navigation.ts";
import { journalBody, journalCoverSrc, journalSource, parseJournalPost } from "../lib/journal.ts";

test("Owner sees Journal and returns from sign-in to the correct article", () => {
  assert(adminNavigation("owner").some(item => item.href === "/admin/journal"));
  assert(!adminNavigation("marketing_editor").some(item => item.href === "/admin/journal"));
  assert.equal(adminNextPath("/admin/journal/linen-slubs?edit=1", "owner"), "/admin/journal/linen-slubs");
  assert.equal(adminNextPath("/admin/journal/linen-slubs", "marketing_editor"), "/admin/products");
});

test("drafts may be incomplete; publication requires editorial copy and a valid cover", () => {
  const draft = parseJournalPost({ title: "Linen & Craft", status: "draft" }, false);
  assert.equal(draft.slug, "linen-craft");
  assert.throws(() => parseJournalPost({ ...draft.fields, status: "published" }, false), /To publish/);
  const published = parseJournalPost({ ...draft.fields, status: "published", version: 2,
    excerpt: "An introduction.", body: "## Weave\n\nA short article.", cover: "/editorial/linen-weave.webp", cover_alt: "Fabric texture" }, true);
  assert.equal(published.version, 2);
  assert.equal(published.slug, undefined);
  assert.throws(() => parseJournalPost({ ...draft.fields, slug: "earth-tones-and-natural-creases" }, false), /unique URL/);
});

test("Journal accepts only managed covers and safe reading links", () => {
  assert.equal(journalCoverSrc("https://other.example/test.jpg"), null);
  assert.equal(journalCoverSrc("/editorial/../other.jpg"), null);
  assert.equal(journalCoverSrc("71f82116-653a-4f83-954e-014ea0cc8815.webp"), "/journal/cover/71f82116-653a-4f83-954e-014ea0cc8815.webp");
  assert.equal(journalSource("javascript:alert(1)"), null);
  assert.equal(journalSource("https://name:password@example.invalid/"), null);
  assert.equal(journalSource("https://linenia.ca/blogs/fabric-and-care"), "https://linenia.ca/blogs/fabric-and-care");
  assert.deepEqual(journalBody("## A heading\n\nA paragraph.\n\nAnother paragraph."), [
    { kind: "heading", text: "A heading" }, { kind: "paragraph", text: "A paragraph." }, { kind: "paragraph", text: "Another paragraph." },
  ]);
});
