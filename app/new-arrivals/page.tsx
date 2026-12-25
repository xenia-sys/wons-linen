import { getStoreTranslator } from "../../lib/store-request";
import type { Metadata } from "next";
import { Catalog } from "../../components/catalog";
import { getCatalog } from "../../lib/catalog";
import { selectNewArrivals } from "../../lib/new-arrivals";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "Discover the latest Women’s and Men’s linen styles from WONS.",
  alternates: { canonical: "/new-arrivals" },
};

export default async function NewArrivalsPage() {
  const t = await getStoreTranslator();
  const { products } = selectNewArrivals(await getCatalog());
  return (
    <>
      <section className="collection-header" aria-labelledby="new-arrivals-title">
        <p className="eyebrow">{t("WONS LINEN / THE LATEST EDIT")}</p>
        <h1 id="new-arrivals-title">{t("New Arrivals")}</h1>
        <p>{t("Discover the latest Women’s and Men’s linen styles.")}</p>
      </section>
      <Catalog products={products} collection="new-arrivals" />
    </>
  );
}
