"use client";
import { useDisplayCurrency } from "./display-currency-provider";
import Image from "next/image";
import Link from "next/link";
import { journalCoverSrc, journalCoverType, type JournalSummary } from "../lib/journal";
import { Arrow } from "./icons";
import styles from "./editorial.module.css";

export function JournalCard({ story }: { story: JournalSummary }) {
  const { t } = useDisplayCurrency();
  const cover = journalCoverSrc(story.cover);
  return (
    <article className={styles.card}>
      <Link href={`/journal/${story.slug}`} className={styles.cardLink}
        aria-labelledby={`title-${story.slug}`}>
        <div className={styles.cardPhoto}>
          {cover && <Image src={cover} alt="" fill sizes="(max-width: 700px) 80vw, (max-width: 1000px) 44vw, (max-width: 1600px) 30vw, 450px"
            unoptimized={Boolean(journalCoverType(story.cover))} style={{ objectPosition: `50% ${story.cover_y}%` }} />}
        </div>
        <h3 id={`title-${story.slug}`}>{t(story.title)}</h3>
        <p>{t(story.excerpt)}</p>
        <span className="underlined-link">{t("Read more")} <Arrow /></span>
      </Link>
    </article>
  );
}
