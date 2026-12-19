import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "../../../components/icons";
import { journalStories } from "../../../lib/editorial";
import styles from "../../../components/editorial.module.css";

type Props = { params: Promise<{ slug: string }> };

async function loadStory({ params }: Props) {
  const { slug } = await params;
  return journalStories.find(story => story.slug === slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await loadStory(props);
  if (!story) notFound();
  return {
    title: story.title,
    description: story.excerpt,
    alternates: { canonical: `/journal/${story.slug}` },
    openGraph: { type: "article", title: story.title, description: story.excerpt,
      images: [{ url: story.photo.src, alt: story.photo.alt }] },
  };
}

export default async function JournalArticle(props: Props) {
  const story = await loadStory(props);
  if (!story) notFound();
  return (
    <article className={styles.article} aria-labelledby="journal-article-title">
      <header className={styles.pageHeading}>
        <Link href="/journal" className="underlined-link">Back to WONS Journal</Link>
        <h1 id="journal-article-title">{story.title}</h1>
        <p>{story.excerpt}</p>
      </header>
      <div className={styles.articlePhoto}>
        <Image src={story.photo.src} alt={story.photo.alt} fill preload sizes="(max-width: 1024px) 90vw, 980px"
          style={{ objectPosition: story.photo.position }} />
      </div>
      <div className={styles.articleBody}>
        {story.sections.map(({ heading, paragraphs }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <Link href="/journal" className="underlined-link">Read more stories <Arrow /></Link>
      </div>
    </article>
  );
}
