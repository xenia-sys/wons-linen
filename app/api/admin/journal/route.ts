import { revalidatePath } from "next/cache";
import { AdminError, adminError, adminJson, authorizedStaff } from "../../../../lib/admin-server";
import {
  isJournalSlug, JOURNAL_COVER_BUCKET, journalCoverType, journalPostSelect, parseJournalPost, type JournalPost,
} from "../../../../lib/journal";

const headers = { "Cache-Control": "private, no-store" };
function slugFrom(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (slug !== null && !isJournalSlug(slug)) throw new AdminError("Journal article not found.", 404);
  return slug;
}
function refreshJournal(slug: string) {
  for (const path of ["/", "/journal", `/journal/${slug}`, "/sitemap.xml"]) revalidatePath(path);
}
function saveError(error: { code?: string }, creating = false) {
  if (error.code === "42501") return new AdminError("You do not have permission for this action.", 403);
  if (error.code === "23505" && creating) return new AdminError("That article URL is already in use.", 409);
  if (error.code === "23514") return new AdminError("Check the journal fields and their character limits.");
  return new AdminError("The article could not be saved. Try again.", 503);
}
async function previewCover(db: Awaited<ReturnType<typeof authorizedStaff>>["db"], post: JournalPost) {
  if (!post.cover || !journalCoverType(post.cover)) return null;
  const { data } = await db.storage.from(JOURNAL_COVER_BUCKET).createSignedUrl(post.cover, 900);
  return data?.signedUrl ?? null;
}

export async function GET(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    const slug = slugFrom(request);
    if (!slug) {
      const { data, error } = await db.from("journal_posts").select("slug,title,status")
        .order("created_at", { ascending: false }).order("slug");
      if (error) throw new AdminError("The Journal could not be loaded. Try again.", 503);
      return Response.json({ posts: data }, { headers });
    }
    const { data, error } = await db.from("journal_posts").select(journalPostSelect).eq("slug", slug).maybeSingle();
    if (error) throw new AdminError("The Journal could not be loaded. Try again.", 503);
    if (!data) throw new AdminError("Journal article not found.", 404);
    const post = data as JournalPost;
    return Response.json({ post, preview: await previewCover(db, post) }, { headers });
  } catch (error) { return adminError(error); }
}

async function save(request: Request, updating: boolean) {
  const { db } = await authorizedStaff(request, true);
  const target = updating ? slugFrom(request) : null;
  if (updating && !target) throw new AdminError("Journal article not found.", 404);
  const { slug, version, fields } = parseJournalPost(await adminJson(request), updating);
  if (fields.cover && journalCoverType(fields.cover)) {
    const { data, error } = await db.storage.from(JOURNAL_COVER_BUCKET).createSignedUrl(fields.cover, 60);
    if (error || !data?.signedUrl) throw new AdminError("Upload the cover photo again before saving.");
  }
  const query = db.from("journal_posts");
  const { data, error } = updating
    ? await query.update(fields).eq("slug", target!).eq("version", version).select(journalPostSelect).maybeSingle()
    : await query.insert({ ...fields, slug }).select(journalPostSelect).single();
  if (error) throw saveError(error, !updating);
  if (!data) throw new AdminError("This article changed in another session. Reload before saving again.", 409);
  const post = data as JournalPost;
  refreshJournal(post.slug);
  return Response.json({ post, preview: await previewCover(db, post) }, { headers, status: updating ? 200 : 201 });
}
export async function POST(request: Request) {
  try { return await save(request, false); }
  catch (error) { return adminError(error); }
}
export async function PATCH(request: Request) {
  try { return await save(request, true); }
  catch (error) { return adminError(error); }
}
