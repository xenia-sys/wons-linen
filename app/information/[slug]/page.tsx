import { getStoreRegion, getStoreTranslator } from "../../../lib/store-request";
import { policyLanguage } from "../../../lib/store-region";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import policies from "../../../content/store-policies.json";
import { policyLinks } from "../../../lib/policy-links";
import { getInformationCopy } from "../../../lib/information-content";
import { informationParagraphs, isInformationPage } from "../../../lib/information-pages";
import { Arrow } from "../../../components/icons";
import "./policy.css";
import styles from "./story.module.css";

type PolicySlug = keyof typeof policies;
type Language = "vi" | "en";
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
};
type PolicyBlock = { kind: string; text?: string; items?: string[] };

function isPolicy(slug: string): slug is PolicySlug {
  return Object.hasOwn(policies, slug);
}

function policyUrl(href: string, lang: Language) {
  return href + "?lang=" + lang;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const url = `/information/${slug}`;
  if (isPolicy(slug)) {
    const language = lang === "vi" || lang === "en" ? lang : policyLanguage((await getStoreRegion()).locale);
    return {
      title: policies[slug][language].title,
      alternates: { canonical: policyUrl(url, language), languages: { en: url, vi: policyUrl(url, "vi") } },
    };
  }
  if (!isInformationPage(slug)) return { title: "Information" };
  return { title: (await getInformationCopy(slug)).title, alternates: { canonical: url } };
}

const contacts: Record<string, string> = {
  "linenwons@gmail.com": "mailto:linenwons@gmail.com",
  "0912 562 991": "tel:+84912562991",
  "0914 841 991": "tel:+84914841991",
};

function policyText(value: string) {
  return value.split(/(linenwons@gmail\.com|0912 562 991|0914 841 991)/g).map((part, index) =>
    Object.hasOwn(contacts, part) ? <a key={index} href={contacts[part]}>{part}</a> : part,
  );
}

function PolicyCopy({ blocks }: { blocks: PolicyBlock[] }) {
  return blocks.map((block, index) => block.kind === "list" && block.items ? (
    <ul key={index}>
      {block.items.map((item) => <li key={item}>{policyText(item)}</li>)}
    </ul>
  ) : block.text ? <p key={index}>{policyText(block.text)}</p> : null);
}

function StorePolicy({ slug, lang }: { slug: PolicySlug; lang: Language }) {
  const { title, effectiveLabel, intro, sections } = policies[slug][lang];
  const { href } = policyLinks[slug];
  return (
    <article className="policy-page" lang={lang} aria-labelledby="policy-title">
      <header className="policy-header">
        <p className="eyebrow">WONS LINEN</p>
        <h1 id="policy-title">{title}</h1>
        <time dateTime="2026-11-21">{effectiveLabel}</time>
        <nav className="policy-language" aria-label={lang === "vi" ? "Ngôn ngữ chính sách" : "Policy language"}>
          <Link href={policyUrl(href, "vi")} hrefLang="vi" lang="vi" aria-current={lang === "vi" ? "page" : undefined}>Tiếng Việt</Link>
          <Link href={href + "?lang=en"} hrefLang="en" lang="en" aria-current={lang === "en" ? "page" : undefined}>English</Link>
        </nav>
      </header>
      <div className="policy-content">
        <PolicyCopy blocks={intro} />
        {sections.map(({ heading, blocks }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <PolicyCopy blocks={blocks} />
          </section>
        ))}
      </div>
      <nav className="policy-related" aria-labelledby="related-policy-title">
        <h2 id="related-policy-title">{lang === "vi" ? "Chính sách liên quan" : "Related policies"}</h2>
        {Object.values(policyLinks).filter((other) => other.href !== href).map((other) => (
          <Link key={other.href} href={policyUrl(other.href, lang)}>{other[lang]}</Link>
        ))}
      </nav>
    </article>
  );
}

export default async function Information({ params, searchParams }: Props) {
  const t = await getStoreTranslator();
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  if (isPolicy(slug)) return <StorePolicy slug={slug} lang={lang === "vi" || lang === "en" ? lang : policyLanguage((await getStoreRegion()).locale)} />;
  if (!isInformationPage(slug)) notFound();
  const page = await getInformationCopy(slug);
  const paragraphs = informationParagraphs(page.body);
  if (slug === "our-story") {
    return (
      <article className={styles.story} aria-labelledby="story-title">
        <div className={styles.cover}>
          <Image src="/editorial/wons-story.webp" alt="A flowing white linen dress in warm afternoon light"
            fill sizes="(max-width: 700px) 100vw, (max-width: 1450px) 42vw, 590px" preload />
        </div>
        <div className={styles.copy}>
          <p className="eyebrow">{t(page.eyebrow)}</p>
          <h1 id="story-title">{t(page.title)}</h1>
          {paragraphs.map((p, index) => <p className={styles.paragraph} key={index}>{t(p)}</p>)}
          <Link href="/shop" className="underlined-link">{t("Explore the collection")} <Arrow /></Link>
        </div>
      </article>
    );
  }
  return (
    <article className="information-page">
      <p className="eyebrow">{t(page.eyebrow)}</p>
      <h1>{t(page.title)}</h1>
      {paragraphs.map((p, index) => (
        <p key={index}>{t(p)}</p>
      ))}
      <Link href="/shop" className="underlined-link">
        {t("Explore the collection →")}
      </Link>
    </article>
  );
}
