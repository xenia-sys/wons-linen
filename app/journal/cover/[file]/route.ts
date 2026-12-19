import { JOURNAL_COVER_BUCKET, journalCoverType } from "../../../../lib/journal";
import { createPublicSupabaseClient } from "../../../../lib/supabase";

const cache = { "Cache-Control": "no-store" };
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = journalCoverType(file);
  if (!type) return new Response(null, { status: 404, headers: cache });
  const { data, error } = await createPublicSupabaseClient().storage.from(JOURNAL_COVER_BUCKET).download(file);
  if (error || !data) return new Response(null, { status: 404, headers: cache });
  return new Response(data, { headers: {
    ...cache, "Content-Type": `image/${type === "jpg" ? "jpeg" : type}`, "X-Content-Type-Options": "nosniff",
  } });
}
