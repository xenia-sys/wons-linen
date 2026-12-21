import { createPublicSupabaseClient } from "./supabase";
import { defaultPalette, parsePalette } from "./materials";

export async function getMaterials() {
  try {
    const { data, error } = await createPublicSupabaseClient().from("materials_palette")
      .select("content").eq("id", "homepage").abortSignal(AbortSignal.timeout(3500)).single();
    if (!error && data?.content) return parsePalette(data.content);
  } catch {
    // Keep the original collection available during a database outage.
  }
  return defaultPalette;
}
