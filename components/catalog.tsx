"use client";
import { useDisplayCurrency } from "./display-currency-provider";
import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { filterProducts } from "../lib/commerce";
import { PRODUCT_CATEGORIES } from "../lib/product-categories";
import type { Department, Product } from "../lib/types";
import { ProductCard } from "./product-card";
import { SearchIcon } from "./icons";
import { useMobileMenuOutlet } from "./mobile-menu-outlet";
export function Catalog({
  products,
  department = "All",
  collection,
}: {
  products: Product[];
  department?: Department | "All";
  collection?: "new-arrivals";
}) {
  const { t, locale } = useDisplayCurrency();
  const newArrivals = collection === "new-arrivals";
  const [arrivalDepartment, setArrivalDepartment] = useState<Department | "All">("All");
  const currentDepartment = newArrivals ? arrivalDepartment : department;
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const menuOutlet = useMobileMenuOutlet();
  const hasRefinements = category !== "All" || arrivalDepartment !== "All" || sort !== "featured";
  const categories = PRODUCT_CATEGORIES.filter(option =>
    products.some(product => product.category === option &&
      (currentDepartment === "All" || product.department === currentDepartment)));
  const filtered = filterProducts(products, currentDepartment, category, query, sort, locale !== "en" ? t : undefined);
  const hasFilters = hasRefinements || query.length > 0;
  const resultLabel = locale === "vi" ? filtered.length + " thiết kế" : locale === "zh" ? `共 ${filtered.length} 款` : `${filtered.length} ${filtered.length === 1 ? "style" : "styles"}`;
  function clearRefinements() {
    setArrivalDepartment("All");
    setCategory("All");
    setSort("featured");
  }
  function clearFilters() {
    clearRefinements();
    setQuery("");
  }
  function selectDepartment(option: Department | "All") {
    setArrivalDepartment(option);
    setCategory("All");
  }
  const sortOptions = <>
    <option value="featured">{newArrivals ? t("Featured, then newest") : t("Featured")}</option>
    <option value="price-asc">{t("Price: low to high")}</option>
    <option value="price-desc">{t("Price: high to low")}</option>
  </>;
  return (
    <section className="catalog-section" aria-label={t("Collection products")}>
      {newArrivals ? (
        <div className="catalog-departments" role="group" aria-label={t("Filter new arrivals by department")}>
          {(["All", "Women", "Men"] as const).map(option => (
            <button key={option} type="button" aria-pressed={arrivalDepartment === option}
              onClick={() => selectDepartment(option)}>
              {option === "All" ? t("All new arrivals") : t(option)}
            </button>
          ))}
        </div>
      ) : <div className="catalog-departments">
        <Link
          href="/shop"
          aria-current={department === "All" ? "page" : undefined}
        >
          {t("All styles")}
        </Link>
        <Link
          href="/women"
          aria-current={department === "Women" ? "page" : undefined}
        >
          {t("Women")}
        </Link>
        <Link
          href="/men"
          aria-current={department === "Men" ? "page" : undefined}
        >
          {t("Men")}
        </Link>
      </div>}
      <div className="catalog-toolbar">
        <div
          className="category-tabs"
          role="group"
          aria-label={t("Filter by category")}
        >
          {["All", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
            >
              {c === "All" ? t("All categories") : t(c)}
            </button>
          ))}
        </div>
        <label className="sort-label">
          {t("Sort by")}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {sortOptions}
          </select>
        </label>
      </div>
      {menuOutlet && createPortal(
        <section className="mobile-menu-refinements" aria-labelledby="mobile-filter-title">
          <div className="mobile-filter-title">
            <h3 id="mobile-filter-title">{t("Filter and sort")}</h3>
            <p role="status">{resultLabel}</p>
          </div>
          {newArrivals && (
            <label>{t("Department")}
              <select value={arrivalDepartment} onChange={event => selectDepartment(event.target.value as Department | "All")}>
                <option value="All">{t("All new arrivals")}</option>
                <option value="Women">{t("Women")}</option>
                <option value="Men">{t("Men")}</option>
              </select>
            </label>
          )}
          <label>{t("Category")}
            <select value={category} onChange={event => setCategory(event.target.value)}>
              {["All", ...categories].map(value => <option value={value} key={value}>{value === "All" ? t("All categories") : t(value)}</option>)}
            </select>
          </label>
          <label>{t("Sort by")}
            <select value={sort} onChange={event => setSort(event.target.value)}>{sortOptions}</select>
          </label>
          <div className="mobile-filter-actions">
            <button type="button" className="text-button" disabled={!hasRefinements} onClick={clearRefinements}>{t("Reset")}</button>
            <button type="button" className="button dark" onClick={() => menuOutlet.closest("dialog")?.close()}>{t("Show")} {resultLabel}</button>
          </div>
        </section>,
        menuOutlet,
      )}
      <div className="catalog-search-row">
        <label className="search-field" htmlFor="search">
          <SearchIcon />
          <input
            id="search"
            aria-label={t("Search styles or colours")}
            type="search"
            placeholder={t("Search styles or colours")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span className="result-count" role="status">
          {resultLabel}
          {query && (locale === "zh" ? ` · “${query}”` : `${locale === "vi" ? " cho" : " for"} “${query}”`)}
        </span>
        {hasFilters && (
          <button
            className="text-button desktop-clear-filters"
            onClick={clearFilters}
          >
            {t("Clear filters")}
          </button>
        )}
        {query && <button type="button" className="text-button mobile-clear-search" onClick={() => setQuery("")}>{t("Clear search")}</button>}
      </div>
      {filtered.length ? (
        <div className="product-grid">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="eyebrow">{t("A FRESH START")}</p>
          <h2>{newArrivals && !products.length ? t("More styles are on the way.") : t("No styles found.")}</h2>
          <p>{newArrivals && !products.length ? t("Explore the WONS collection while you wait.") : t("Try another search or clear your filters.")}</p>
          {hasFilters ? <button className="button dark desktop-clear-filters" onClick={clearFilters}>{t("Clear filters")}</button>
            : <Link className="button dark" href="/shop">{t("Shop all styles")}</Link>}
        </div>
      )}
    </section>
  );
}
