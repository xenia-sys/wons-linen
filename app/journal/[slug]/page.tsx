import { getStoreTranslator } from "../../../lib/store-request";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Arrow } from "../../../components/icons";
import { getJournalPost } from "../../../lib/journal-content";
import { journalBody, journalCoverSrc, journalCoverType, journalSource, legacyJournalSlug, slubsJournalSlug } from "../../../lib/journal";
import styles from "../../../components/editorial.module.css";

type Props = { params: Promise<{ slug: string }> };

async function loadStory({ params }: Props) {
  const { slug } = await params;
  const story = await getJournalPost(slug === legacyJournalSlug ? slubsJournalSlug : slug);
  if (!story) notFound();
  if (slug === legacyJournalSlug) permanentRedirect(`/journal/${story.slug}`);
  return story;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await loadStory(props);
  const cover = journalCoverSrc(story.cover);
  return {
    title: story.title,
    description: story.excerpt,
    alternates: { canonical: `/journal/${story.slug}` },
    openGraph: { type: "article", title: story.title, description: story.excerpt,
      ...(cover ? { images: [{ url: cover, alt: story.cover_alt }] } : {}) },
  };
}

export default async function JournalArticle(props: Props) {
  const t = await getStoreTranslator();
  const story = await loadStory(props);
  const cover = journalCoverSrc(story.cover);
  const source = journalSource(story.source_url);
  return (
    <article className={styles.article} aria-labelledby="journal-article-title">
      <header className={styles.pageHeading}>
        <Link href="/journal" className="underlined-link">{t("Back to WONS Journal")}</Link>
        <h1 id="journal-article-title">{t(story.title)}</h1>
        <p>{t(story.excerpt)}</p>
      </header>
      {cover && <div className={styles.articlePhoto}>
        <Image src={cover} alt={story.cover_alt} fill preload sizes="(max-width: 1024px) 90vw, 980px"
          unoptimized={Boolean(journalCoverType(story.cover))} style={{ objectPosition: `50% ${story.cover_y}%` }} />
      </div>}
      <div className={styles.articleBody}>
        {journalBody(story.body).map(({ kind, text }, index) =>
          kind === "heading" ? <h2 key={index}>{t(text)}</h2> : <p key={index}>{t(text)}</p>
        )}
        {source && <p><a href={source} className="underlined-link" rel="noreferrer">{t("Further reading")} <Arrow diagonal /></a></p>}
        <Link href="/journal" className="underlined-link">{t("Read more stories")} <Arrow /></Link>
      </div>
    </article>
  );
}
