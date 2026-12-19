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

export type JournalStory = {
  slug: string;
  title: string;
  excerpt: string;
  photo: ReturnType<typeof photo>;
  sections: ReadonlyArray<{ heading: string; paragraphs: readonly string[] }>;
};

export const journalStories: readonly JournalStory[] = [
  {
    slug: "seeing-the-person-before-the-garment",
    title: "Seeing the person before the garment",
    excerpt: "The small choices that make a linen silhouette feel natural on the person wearing it.",
    photo: white,
    sections: [
      {
        heading: "Leave a little room to move",
        paragraphs: [
          "Picture a morning in Saigon, with sunlight on the fabric before you step out the door. How the linen feels in that moment matters more to us than a seasonal trend.",
          "A dress should let you walk comfortably. A shirt should feel at home in a morning meeting and at coffee later that afternoon. The design starts with those everyday moments.",
        ],
      },
      {
        heading: "Look inside the garment",
        paragraphs: [
          "Turn a favourite piece inside out and you notice the things you might miss on a hanger: the way a seam sits, the depth of a hem, the space around a collar. These details shape how the garment feels each time you wear it.",
        ],
      },
    ],
  },
  {
    slug: "from-flax-fields-to-the-atelier",
    title: "From flax fields to the atelier",
    excerpt: "How the texture, weight and drape of linen shape the pieces we reach for every day.",
    photo: clay,
    sections: [
      {
        heading: "What changes with wear",
        paragraphs: [
          "Linen begins with flax, but the finished cloth can feel quite different from one weave to another. A new garment may feel crisp and settle into a softer drape with wear. Check the garment’s own care label before washing.",
        ],
      },
      {
        heading: "Choosing the right weight",
        paragraphs: [
          "A lighter cloth can give a shirt or dress more movement. A fabric with more body can help a trouser leg hold its line. Weight is one part of that choice, alongside the weave and the cut.",
        ],
      },
    ],
  },
  {
    slug: "earth-tones-and-natural-creases",
    title: "Earth tones and the beauty of natural creases",
    excerpt: "A closer look at the soft folds and earthy colours that give linen its character.",
    photo: oat,
    sections: [
      {
        heading: "The folds are part of the fabric",
        paragraphs: [
          "Linen takes on the small creases of a day spent in it. At the elbow or across the lap, those folds catch the light differently and give the cloth a texture of its own.",
          "White and oat bring out the quiet tones in a weave. Olive and black give the same folds a little more depth. Try looking at the fabric in daylight before you choose a shade.",
        ],
      },
    ],
  },
  {
    slug: "linen-from-weekday-to-weekend",
    title: "Linen from weekday to weekend",
    excerpt: "Simple combinations that let your favourite linen pieces carry you from work to the weekend.",
    photo: pink,
    sections: [
      {
        heading: "Start with two tones",
        paragraphs: [
          "Pair white with oat for a soft tonal look, olive with black for more contrast, or a pink top with white shorts for a slower afternoon.",
          "A change of shoes or a woven bag can take the same outfit into the rest of the day. Start with the pieces you already reach for and change one detail at a time.",
        ],
      },
    ],
  },
];
