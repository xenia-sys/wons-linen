import { cache } from "react";
import { createPublicSupabaseClient } from "./supabase";
import { isJournalSlug, journalPostSelect, journalSummarySelect, type JournalPost, type JournalSummary } from "./journal";

export const getJournalSummaries = cache(async (limit = 100): Promise<JournalSummary[]> => {
  const { data, error } = await createPublicSupabaseClient().from("journal_posts")
    .select(journalSummarySelect).eq("status", "published")
    .order("created_at", { ascending: false }).order("slug").limit(limit)
    .abortSignal(AbortSignal.timeout(4000));
  if (error) throw Error("The WONS Journal could not be loaded.");
  return (data ?? []) as JournalSummary[];
});
export const getJournalPost = cache(async (slug: string): Promise<JournalPost | null> => {
  if (!isJournalSlug(slug)) return null;
  const { data, error } = await createPublicSupabaseClient().from("journal_posts")
    .select(journalPostSelect).eq("slug", slug).eq("status", "published")
    .abortSignal(AbortSignal.timeout(4000)).maybeSingle();
  if (error) throw Error("This Journal article could not be loaded.");
  return data as JournalPost | null;
});
