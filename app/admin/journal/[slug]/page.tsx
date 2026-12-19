import { notFound } from "next/navigation";
import { JournalEditor } from "../../../../components/admin/journal";
import { isJournalSlug } from "../../../../lib/journal";
export default async function JournalPostAdminPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "new" && !isJournalSlug(slug)) notFound();
  return <JournalEditor key={slug} slug={slug === "new" ? null : slug} />;
}
