import type { Metadata } from "next";
import { CollectionPage } from "../../components/collection-page";
export const metadata: Metadata = {
  title: "Women",
  description: "Linen clothing for Women from WONS LINEN, with easy silhouettes for every day.",
  alternates: { canonical: "/women" },
};
export default function Women() {
  return <CollectionPage department="Women" />;
}
