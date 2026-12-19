import Image from "next/image";
import Link from "next/link";
import type { JournalStory } from "../lib/editorial";
import { Arrow } from "./icons";
import styles from "./editorial.module.css";

export function JournalCard({ story }: { story: JournalStory }) {
  return (
    <article className={styles.card}>
      <Link href={`/journal/${story.slug}`} className={styles.cardLink}
        aria-labelledby={`title-${story.slug}`}>
        <div className={styles.cardPhoto}>
          <Image src={story.photo.src} alt="" fill sizes="(max-width: 700px) 80vw, (max-width: 1000px) 44vw, (max-width: 1600px) 30vw, 450px"
            style={{ objectPosition: story.photo.position }} />
        </div>
        <h3 id={`title-${story.slug}`}>{story.title}</h3>
        <p>{story.excerpt}</p>
        <span className="underlined-link">Read more <Arrow /></span>
      </Link>
    </article>
  );
}
