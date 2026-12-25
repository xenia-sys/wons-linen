"use client";
import { useDisplayCurrency } from "./display-currency-provider";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { showBagControls } from "../lib/bag-visibility";
import { useBag } from "./cart-provider";
import { AccountIcon, BagIcon, SearchIcon } from "./icons";
import { CurrencySelector, LanguageSelector } from "./currency-selector";
import { storefrontCollections, storefrontEditorial } from "../lib/storefront-navigation";
import "./storefront-header.css";

export function Header({ ordersPaused, menuOutletRef }: {
  ordersPaused: boolean;
  menuOutletRef: (element: HTMLDivElement | null) => void;
}) {
  const { t } = useDisplayCurrency();
  const pathname = usePathname();
  const { count } = useBag();
  const menu = useRef<HTMLDialogElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => { menu.current?.close(); }, [pathname]);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const updateHeader = () => setCompact(wide.matches && window.scrollY >= 48);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    wide.addEventListener("change", updateHeader);
    return () => {
      window.removeEventListener("scroll", updateHeader);
      wide.removeEventListener("change", updateHeader);
    };
  }, []);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => { if (desktop.matches) menu.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function navigationLinks(onClick?: () => void) {
    return [...storefrontCollections, ...storefrontEditorial].map(({ label, href }) => (
      <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={onClick}>{t(label)}</Link>
    ));
  }

  return (
    <>
      <a className="skip-link" href="#main">{t("Skip to content")}</a>
      <header className="site-header" data-compact={compact}>
        <button className="mobile-menu-toggle" type="button" aria-label={t("Open navigation menu")}
          aria-haspopup="dialog" aria-controls="mobile-navigation" onClick={() => menu.current?.showModal()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
        <Link href="/" className="logo" aria-label={t("WONS home")}>
          <span className="logo-crop">
            {/* A pre-sized 400px static logo: served as is, without Vercel image transformations. */}
            <Image src="/wons-logo-header.png" alt="WONS Fashion" width={200} height={200} priority unoptimized />
          </span>
        </Link>
        <nav aria-label={t("Main navigation")} className="main-nav">{navigationLinks()}</nav>
        <div className="header-actions">
          <Link href="/shop#search" className="search-link" aria-label={t("Search the collection")}><SearchIcon /></Link>
          <LanguageSelector />
          <CurrencySelector />
          {showBagControls && !ordersPaused && (
            <Link href="/bag" className="bag-link" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}>
              <BagIcon />
              <span className="bag-label">{t("Bag")}</span>
              <span className="bag-count" aria-hidden="true">{count}</span>
            </Link>
          )}
          <Link href="/account" className="account-link" aria-label={t("My account")}
            aria-current={pathname === "/account" ? "page" : undefined}>
            <AccountIcon /><span className="account-label">{t("Account")}</span>
          </Link>
        </div>
        <dialog id="mobile-navigation" className="mobile-navigation" ref={menu} aria-labelledby="mobile-navigation-title"
          onClick={event => { if (event.target === event.currentTarget) menu.current?.close(); }}>
          <div className="mobile-navigation-inner">
            <div className="mobile-panel-heading">
              <h2 id="mobile-navigation-title">{t("Menu")}</h2>
              <button type="button" className="mobile-panel-close" aria-label={t("Close navigation menu")} onClick={() => menu.current?.close()}>×</button>
            </div>
            <nav aria-label={t("Main navigation")} className="mobile-nav-links">{navigationLinks(() => menu.current?.close())}</nav>
            <div className="mobile-menu-outlet" ref={menuOutletRef} />
            <div className="mobile-menu-currency"><span>{t("Language")}</span><LanguageSelector /></div>
            <div className="mobile-menu-currency"><span>{t("Currency")}</span><CurrencySelector statusId="mobile-currency-status" /></div>
          </div>
        </dialog>
      </header>
    </>
  );
}
