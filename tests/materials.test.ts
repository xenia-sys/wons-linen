import test from "node:test";
import assert from "node:assert/strict";
import { defaultPalette, parsePalette } from "../lib/materials.ts";

test("palette preserves the six initial shades and accepts reordered styling photos", () => {
  const draft = parsePalette(defaultPalette);
  assert.deepEqual(draft, defaultPalette);
  draft.shades.reverse();
  draft.shades[0].photo.src = "materials/11111111-1111-4111-8111-111111111111.webp";
  assert.deepEqual(parsePalette(draft), draft);
});

test("palette rejects unsafe images, duplicate shades and invalid values", () => {
  const draft = parsePalette(defaultPalette);
  const [first, second] = draft.shades;
  for (const patch of [{ name: second.name }, { hex: "#xyz" }, { gsm: -2 }, { gsm: 1.5 },
    { material: " " }, { photo: { ...first.photo, src: "https://outside.example/file.jpg" } },
    { photo: { ...first.photo, position: "50% 110%" } }]) {
    draft.shades[0] = { ...first, ...patch };
    assert.throws(() => parsePalette(draft));
  }
  assert.throws(() => parsePalette({ ...defaultPalette, shades: [] }));
});
