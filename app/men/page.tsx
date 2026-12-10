import type { Metadata } from "next";
import { CollectionPage } from "../../components/collection-page";
export const metadata: Metadata = {
  title: "Men",
  description: "Linen clothing for Men from WONS LINEN, with easy silhouettes for every day.",
  alternates: { canonical: "/men" },
};
export default function Men() {
  return <CollectionPage department="Men" />;
}
