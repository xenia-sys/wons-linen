import { getStoreTranslator } from "../../lib/store-request";
import type { Metadata } from "next";
import { JournalCard } from "../../components/journal-card";
import { getJournalSummaries } from "../../lib/journal-content";
import styles from "../../components/editorial.module.css";

export const metadata: Metadata = {
  title: "WONS Journal",
  description: "Stories about the people, craft and everyday life behind WONS Linen.",
  alternates: { canonical: "/journal" },
};

export default async function Journal() {
  const t = await getStoreTranslator();
  const stories = await getJournalSummaries();
  return (
    <section className={styles.journalPage} aria-labelledby="journal-page-title">
      <header className={styles.pageHeading}>
        <p className="eyebrow">{t("NOTES FROM WONS")}</p>
        <h1 id="journal-page-title">{t("WONS Journal")}</h1>
        <p>{t("Stories about the people, craft and everyday life behind WONS Linen.")}</p>
      </header>
      {stories.length === 0 && <p className={styles.pageHeading}>{t("New stories are on the way.")}</p>}
      <div className={styles.journalGrid}>
        {stories.map(story => <JournalCard key={story.slug} story={story} />)}
      </div>
    </section>
  );
}
