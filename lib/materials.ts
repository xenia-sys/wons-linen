import { fabricShades } from "./editorial.ts";

export type Shade = {
  name: string; hex: string; material: string; gsm: number; note: string;
  photo: { src: string; alt: string; position: string };
};
export type Palette = { label: string; title: string; footer: string; shades: Shade[] };

export const defaultPalette: Palette = {
  label: "MATERIALS & COLOUR",
  title: "The Linen Palette",
  footer: "A guide to our palette. See each product for its available colours and fabric details.",
  shades: fabricShades.map(shade => ({ ...shade, material: "LINEN" })),
};

function field(value: unknown, max: number) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max)
    throw new Error("Invalid palette field");
  return value.trim();
}

export function parsePalette(value: unknown): Palette {
  const input = value as Palette;
  if (!Array.isArray(input?.shades) || input.shades.length !== fabricShades.length)
    throw new Error("Invalid palette size");
  const names = new Set<string>();
  const shades = input.shades.map(shade => {
    const name = field(shade.name, 60);
    const hex = field(shade.hex, 7);
    const src = field(shade.photo.src, 160);
    const position = field(shade.photo.position, 12);
    if (names.has(name.toLowerCase()) || !/^#[a-f0-9]{6}$/i.test(hex)
      || !Number.isInteger(shade.gsm) || shade.gsm < 1 || shade.gsm > 9999
      || !/^50% (100|[0-9]{1,2})%$/.test(position)
      || !(fabricShades.some(item => item.photo.src === src)
        || /^materials\/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$/.test(src)))
      throw new Error("Invalid linen shade");
    names.add(name.toLowerCase());
    return { name, hex, gsm: shade.gsm, material: field(shade.material, 60), note: field(shade.note, 300),
      photo: { src, position, alt: field(shade.photo.alt, 300) } };
  });
  return { label: field(input.label, 60), title: field(input.title, 90), footer: field(input.footer, 400), shades };
}
