import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "../components/icons";
import { ProductCard } from "../components/product-card";
import { getCatalog } from "../lib/catalog";
import { getStorefrontImages } from "../lib/storefront-content";
import { storefrontImageUrl } from "../lib/storefront-images";
import { storeAddress, storeStructuredData } from "../lib/store-identity";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "WONS LINEN | Pure Linen Clothing in Ho Chi Minh City" },
  description: "The official WONS LINEN website. 100% linen clothing for Women and Men: dresses, shirts, trousers and sets. Visit our store at 115 Trần Huy Liệu, Phú Nhuận, Ho Chi Minh City.",
  alternates: { canonical: "/" },
};

const collectionTiles = [
  { slot: "home-women", href: "/women", title: "Women", number: "01", image: "/editorial/women-collection.webp" },
  { slot: "home-men", href: "/men", title: "Men", number: "02", image: "/editorial/men-collection.webp" },
] as const;

const { streetAddress, addressLocality } = storeAddress;
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`WONS Fashion, ${streetAddress}, ${addressLocality}`)}`;

export default async function Home() {
  const [products, covers] = await Promise.all([getCatalog(), getStorefrontImages()]);
  const hero = covers["home-hero"];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeStructuredData) }} />
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className="eyebrow">WONS LINEN / THE FIRST EDIT</p>
          <h1 id="hero-title">Linen for<br /> <em>slower days.</em></h1>
          <p className={styles.lede}>
            Easy silhouettes and natural textures for Women and Men. Made to wear at your own pace.
          </p>
          <div className={styles.heroActions}>
            <Link href="/shop" className={styles.primary}>Shop All <Arrow /></Link>
            <Link href="/new-arrivals" className="underlined-link">New Arrivals <Arrow /></Link>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src={hero ? storefrontImageUrl(hero.storage_path) : "/editorial/wons-studio.webp"}
            alt={hero?.alt ?? "Linen garments under the WONS sign in the studio"}
            fill
            sizes="(max-width: 700px) 100vw, 58vw"
            preload
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="collection-title">
        <div className={styles.heading}>
          <div>
            <p className="eyebrow">FIND YOUR EVERYDAY LINEN</p>
            <h2 id="collection-title">Shop by collection</h2>
          </div>
        </div>
        <div className={styles.collections}>
          {collectionTiles.map(({ slot, href, title, number, image }) => {
            const cover = covers[slot];
            return (
              <Link key={slot} href={href} className={styles.collectionLink} aria-labelledby={slot}>
                <div className={styles.collectionPhoto}>
                  <Image src={cover ? storefrontImageUrl(cover.storage_path) : image}
                    alt={cover?.alt ?? ""} fill
                    sizes="(max-width: 700px) 46vw, (max-width: 1536px) 44vw, 680px" />
                </div>
                <div className={styles.collectionLabel}>
                  <span className={styles.collectionNumber} aria-hidden="true">{number} /</span>
                  <h3 id={slot}>{title}</h3>
                  <Arrow diagonal />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`${styles.section} ${styles.edit}`} aria-labelledby="edit-title">
        <div className={styles.heading}>
          <div>
            <p className="eyebrow">A CONSIDERED WARDROBE</p>
            <h2 id="edit-title">The Linen Edit</h2>
          </div>
          <Link href="/shop" className="underlined-link">View all styles <Arrow /></Link>
        </div>
        {products.length ? (
          <div className={`product-grid ${styles.products}`}>
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} imageSizes="(max-width: 1024px) 45vw, (max-width: 1582px) 22vw, 335px" />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>New styles are on the way. Get to know WONS while we prepare the next edit.</p>
        )}
      </section>

      <section className={styles.story} aria-labelledby="story-title">
        <div className={styles.storyPhoto}>
          <Image src="/editorial/wons-story.webp" alt="A flowing white linen dress in warm afternoon light"
            fill sizes="(max-width: 700px) 100vw, (max-width: 1536px) 48vw, 740px" />
        </div>
        <div className={styles.storyCopy}>
          <p className="eyebrow">THE WONS WAY</p>
          <h2 id="story-title">A closer look<br /> <em>at linen.</em></h2>
          <p className={styles.lede}>
            The grain of the weave. The folds that come with wear. A little room to move. These are the details we make space for.
          </p>
          <Link href="/information/our-story" className="underlined-link">Read our story <Arrow /></Link>
          <figure className={styles.swatch}>
            <Image src="/editorial/linen-weave.webp" alt="Close-up of the woven fibres in natural linen"
              width={112} height={112} />
            <figcaption>THE LINEN WEAVE</figcaption>
          </figure>
        </div>
      </section>

      <section className={`${styles.section} ${styles.visit}`} aria-labelledby="visit-title">
        <div>
          <p className="eyebrow">WONS IN HO CHI MINH CITY</p>
          <h2 id="visit-title">Visit WONS</h2>
        </div>
        <address>{streetAddress}<br />{addressLocality}, Vietnam</address>
        <a href={directions} className="underlined-link">Get directions <Arrow diagonal /></a>
      </section>
    </>
  );
}
