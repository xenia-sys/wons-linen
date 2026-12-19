export const JOURNAL_COVER_BUCKET = "journal-covers";
export const legacyJournalSlug = "earth-tones-and-natural-creases";
export const slubsJournalSlug = "linen-slubs";
export const journalLimits = { title: 120, excerpt: 300, body: 20000, cover_alt: 250, source_url: 1000 } as const;
export const journalCoverChoices = [
  ["/editorial/wons-story.webp", "White linen dress"],
  ["/editorial/women-collection.webp", "Linen in the WONS studio"],
  ["/editorial/men-collection.webp", "Rack of linen shirts"],
  ["/editorial/linen-weave.webp", "Close-up of woven linen"],
  ["/editorial/linen-slubs-detail.webp", "Linen weave macro"],
  ["/editorial/pink-styling.webp", "Pink linen and white shorts"],
  ["/editorial/wons-studio.webp", "WONS studio sign"],
] as const;

export type JournalSummary = { slug: string; title: string; excerpt: string; cover: string | null; cover_alt: string; cover_y: number };
export type JournalPost = JournalSummary & {
  body: string;
  source_url: string | null;
  status: "draft" | "published";
  version: number;
};
export const journalSummarySelect = "slug,title,excerpt,cover,cover_alt,cover_y";
export const journalPostSelect = `${journalSummarySelect},body,source_url,status,version`;

export function isJournalSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    && !["new", "cover", legacyJournalSlug].includes(value);
}
export function journalSlug(title: string) {
  return title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100).replace(/-$/, "");
}
export function journalCoverType(value: unknown) {
  if (typeof value !== "string") return null;
  return /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$/.exec(value)?.[1] ?? null;
}
export function journalCoverSrc(cover: string | null) {
  if (cover === "/editorial/linen-weave.webp") return "/editorial/linen-weave-detail.webp";
  if (journalCoverType(cover)) return `/journal/cover/${cover}`;
  return journalCoverChoices.some(([path]) => path === cover) ? cover : null;
}
export function journalSource(value: string | null) {
  if (!value || !/^https:\/\/[^\s]+$/i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
export function journalBody(body: string) {
  return body.replace(/\r\n?/g, "\n").split(/\n\s*\n/).filter(part => part.trim()).flatMap(block => {
    const text = block.trim();
    const heading = /^## ([^\n]+)(?:\n([\s\S]+))?$/.exec(text);
    return heading
      ? [{ kind: "heading", text: heading[1] }, ...(heading[2]?.trim() ? [{ kind: "paragraph", text: heading[2].trim() }] : [])]
      : [{ kind: "paragraph", text }];
  });
}
export function parseJournalPost(value: unknown, updating: boolean) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid journal post.");
  const src = value as Record<string, unknown>;
  const read = (key: keyof typeof journalLimits) => {
    const text = typeof src[key] === "string" ? src[key].replace(/\r\n?/g, "\n").trim() : "";
    if (text.length > journalLimits[key] || /[\u0000-\u0008\u000B-\u001F\u007F]/.test(text) ||
        (key !== "body" && /[\t\n]/.test(text))) throw Error("Check the journal fields and their character limits.");
    return text;
  };
  const title = read("title"), excerpt = read("excerpt"), body = read("body"), cover_alt = read("cover_alt");
  if (!title) throw Error("Enter an article title.");
  const slug = updating ? undefined : (typeof src.slug === "string" && src.slug ? src.slug : journalSlug(title));
  if (!updating && !isJournalSlug(slug)) throw Error("Use a unique URL with lowercase letters, numbers and hyphens.");
  const status = src.status;
  if (status !== "draft" && status !== "published") throw Error("Choose Draft or Published.");
  const cover = src.cover === "" || src.cover == null ? null : src.cover;
  if (cover !== null && (typeof cover !== "string" || !journalCoverSrc(cover))) throw Error("Choose or upload a valid cover photo.");
  const cover_y = src.cover_y ?? 50;
  if (typeof cover_y !== "number" || !Number.isInteger(cover_y) || cover_y < 0 || cover_y > 100) throw Error("Choose a cover position from 0 to 100.");
  const sourceText = read("source_url");
  const source_url = journalSource(sourceText);
  if (sourceText && !source_url) throw Error("Use an HTTPS link for further reading.");
  if (status === "published" && (!excerpt || !journalBody(body).some(block => block.kind === "paragraph") || !cover || !cover_alt))
    throw Error("To publish, add a summary, article text, a cover photo and its description.");
  const version = src.version;
  if (updating && (typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > 2147483647))
    throw Error("Reload the article before saving.");
  return { slug, version: typeof version === "number" ? version : 0, fields: { title, excerpt, body, cover, cover_alt, cover_y, source_url, status } };
}
