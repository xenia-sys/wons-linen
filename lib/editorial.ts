const photo = (name: string, alt: string, position = "center") => ({
  src: `/editorial/${name}.webp`, alt, position,
});

const oat = photo("oat-styling", "Navy linen top with oat trousers", "50% 46%");
const white = photo("wons-story", "A white linen dress in warm afternoon light", "50% 62%");
const olive = photo("olive-styling", "An olive linen shirt with dark trousers", "50% 32%");
const pink = photo("pink-styling", "A soft pink linen top with white shorts", "50% 32%");
const clay = photo("men-collection", "Linen shirts in a range of tones, including warm clay", "50% 64%");
const black = photo("black-styling", "A light flax shirt with black trousers", "50% 65%");

export const fabricShades = [
  { name: "Natural Oat", hex: "#D8CEBE", gsm: 185, note: "A warm flax tone with a soft, understated finish.", photo: oat },
  { name: "Soft White", hex: "#F2EFE9", gsm: 180, note: "A soft white that catches daylight without looking stark.", photo: white },
  { name: "Olive", hex: "#7E846B", gsm: 190, note: "A muted, earthy green with a quiet depth.", photo: olive },
  { name: "Creamy Pink", hex: "#E6D2CC", gsm: 175, note: "A pale, warm pink that pairs easily with white and oat.", photo: pink },
  { name: "Terracotta Clay", hex: "#9B7B65", gsm: 210, note: "A clay brown with a soft, sun-warmed undertone.", photo: clay },
  { name: "Deep Black", hex: "#2C2C2A", gsm: 200, note: "A deep black with subtle texture from the linen weave.", photo: black },
] as const;

// The supplied editorial set includes a poster. Add a published film source when available.
export const craftsmanshipFilm: { poster: typeof white; src: string | null; captions: string | null } = {
  poster: white,
  src: null,
  captions: null,
};
