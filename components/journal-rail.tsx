"use client";
import { useDisplayCurrency } from "./display-currency-provider";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { JournalSummary } from "../lib/journal";
import { Arrow } from "./icons";
import { JournalCard } from "./journal-card";
import styles from "./editorial.module.css";

export function JournalRail({ stories }: { stories: JournalSummary[] }) {
  const { t } = useDisplayCurrency();
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const list = rail.current;
    if (!list) return;
    const measure = () => setEdges({ start: list.scrollLeft <= 1, end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 2 });
    measure();
    list.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [stories.length]);

  function move(direction: number) {
    const list = rail.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!list || !first || !second) return;
    const gap = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    list.scrollBy({
      left: direction * gap,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section className={styles.journal} aria-labelledby="journal-title">
      <div className={styles.journalInner}>
        <div className={styles.journalHeader}>
          <div>
            <p className="eyebrow">{t("NOTES FROM WONS")}</p>
            <h2 id="journal-title">{t("WONS Journal")}</h2>
            <p>{t("Stories about the people, craft and everyday life behind WONS Linen.")}</p>
          </div>
          <Link href="/journal" className="underlined-link">{t("Read all stories")} <Arrow /></Link>
        </div>
        <div className={styles.railControls}>
          <button type="button" aria-controls="journal-stories" aria-label={t("Previous journal stories")} disabled={edges.start} onClick={() => move(-1)}>‹</button>
          <button type="button" aria-controls="journal-stories" aria-label={t("Next journal stories")} disabled={edges.end} onClick={() => move(1)}>›</button>
        </div>
        <ul ref={rail} id="journal-stories" className={styles.rail}>
          {stories.map(story => <li key={story.slug}><JournalCard story={story} /></li>)}
        </ul>
      </div>
    </section>
  );
}
