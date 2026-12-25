import { getStoreTranslator } from "../lib/store-request";
import { getCatalog } from "../lib/catalog";
import { Catalog } from "./catalog";
export async function CollectionPage({
  department = "All",
}: {
  department?: "All" | "Women" | "Men";
}) {
  const t = await getStoreTranslator();
  const products = await getCatalog();
  return (
    <>
      <section className="collection-header">
        <p className="eyebrow">{t("WONS LINEN / THE FIRST EDIT")}</p>
        <h1>
          {department === "All"
            ? t("The whole collection.")
            : department === "Men"
              ? t("Ease, in every detail.")
              : t("Softness, in your own way.")}
        </h1>
        <p>
          {department === "All"
            ? t("An invitation to slow down. Discover the Women’s and Men’s linen edit.")
            : t(`A first look at the ${department.toLowerCase()}’s collection. Simple lines, room to breathe.`)}
        </p>
      </section>
      <Catalog key={department} products={products} department={department} />
    </>
  );
}
