import type { Metadata } from "next";
import { JournalCard } from "../../components/journal-card";
import { journalStories } from "../../lib/editorial";
import styles from "../../components/editorial.module.css";

export const metadata: Metadata = {
  title: "WONS Journal",
  description: "Stories about the people, craft and everyday life behind WONS Linen.",
  alternates: { canonical: "/journal" },
};

export default function Journal() {
  return (
    <section className={styles.journalPage} aria-labelledby="journal-page-title">
      <header className={styles.pageHeading}>
        <p className="eyebrow">NOTES FROM WONS</p>
        <h1 id="journal-page-title">WONS Journal</h1>
        <p>Stories about the people, craft and everyday life behind WONS Linen.</p>
      </header>
      <div className={styles.journalGrid}>
        {journalStories.map(story => <JournalCard key={story.slug} story={story} />)}
      </div>
    </section>
  );
}
