import type { MetadataRoute } from "next";
import { getCatalog } from "../lib/catalog";
import policies from "../content/store-policies.json";
import { informationPages } from "../lib/information-pages";
import { siteUrl as site } from "../lib/store-identity";
import { getJournalSummaries } from "../lib/journal-content";

// Rebuilt at most hourly so newly published products appear without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, stories] = await Promise.all([getCatalog(), getJournalSummaries().catch(() => [])]);
  const pages = ["", "/women", "/men", "/shop", "/new-arrivals"].map((path) => ({
    url: `${site}${path || "/"}`,
    changeFrequency: "weekly" as const,
    priority: path ? 0.8 : 1,
  }));
  const information = [...Object.keys(informationPages), ...Object.keys(policies)].map((slug) => ({
    url: `${site}/information/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.3,
  }));
  const styles = products.map((product) => ({
    url: `${site}/products/${product.slug}`,
    lastModified: product.created_at ? new Date(product.created_at) : undefined,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  const journal = ["/journal", ...stories.map(({ slug }) => `/journal/${slug}`)].map((path) => ({
    url: `${site}${path}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));
  return [...pages, ...styles, ...information, ...journal];
}
