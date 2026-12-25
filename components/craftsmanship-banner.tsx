import { getStoreTranslator } from "../lib/store-request";
import Image from "next/image";
import Link from "next/link";
import { craftsmanshipFilm } from "../lib/editorial";
import { Arrow } from "./icons";
import styles from "./editorial.module.css";

export function CraftsmanshipBanner() {
  const { poster, src, captions } = craftsmanshipFilm;
  return (
    <section className={styles.craft} aria-labelledby="craft-title">
      <div className={styles.craftMedia}>
        {src ? (
          <video controls playsInline preload="none" poster={poster.src} aria-label="WONS craftsmanship film">
            <source src={src} type="video/mp4" />
            {captions && <track src={captions} kind="captions" srcLang="en" label="English" default />}
          </video>
        ) : (
          <picture>
            <source media="(max-width: 700px)" srcSet="/editorial/craftsmanship-mobile.webp" />
            <Image src="/editorial/craftsmanship-wide.webp" alt={poster.alt} fill unoptimized
              className={styles.craftPoster} style={{ objectPosition: "50% 57%" }} />
          </picture>
        )}
        {!src && (
          <div className={styles.craftOverlay}>
            <CraftCopy />
          </div>
        )}
      </div>
      {src && <div className={styles.craftBelow}><CraftCopy /></div>}
    </section>
  );
}

async function CraftCopy() {
  const t = await getStoreTranslator();
  return (
    <>
      <h2 id="craft-title">{t("The Mark of Craftsmanship")}</h2>
      <p>{t("From the fall of the fabric to the finish of a seam, the details shape how a piece feels on an ordinary day.")}</p>
      <div className={styles.craftLinks}>
        <Link href="/shop" className="underlined-link">{t("Explore the collection")} <Arrow /></Link>
        <Link href="/information/our-story" className="underlined-link">{t("Our story")} <Arrow /></Link>
      </div>
    </>
  );
}
