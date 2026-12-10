import type { Metadata } from "next";
import { CollectionPage } from "../../components/collection-page";
export const metadata: Metadata = {
  title: "Shop All",
  description: "Shop all WONS LINEN styles for Women and Men: linen shirts, dresses, skirts, trousers, shorts and sets.",
  alternates: { canonical: "/shop" },
};
export default function Shop() {
  return <CollectionPage />;
}
