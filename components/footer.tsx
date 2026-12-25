"use client";
import Link from "next/link";
import { Arrow, FacebookIcon, InstagramIcon, ThreadsIcon } from "./icons";
import { policyLinks } from "../lib/policy-links";
import { socialProfiles } from "../lib/store-identity";
import { storefrontCollections, storefrontEditorial } from "../lib/storefront-navigation";
import { useDisplayCurrency } from "./display-currency-provider";
const socialLinks = [
  { label: "WONS LINEN on Instagram", href: socialProfiles.instagram, Icon: InstagramIcon },
  { label: "WONS Fashion on Facebook", href: socialProfiles.facebook, Icon: FacebookIcon },
  { label: "WONS LINEN on Threads", href: socialProfiles.threads, Icon: ThreadsIcon },
];
export function Footer({ ordersOpen, ordersPaused }: { ordersOpen: boolean; ordersPaused: boolean }) {
  const { t, locale } = useDisplayCurrency();
  const { currency } = useDisplayCurrency();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <p className="eyebrow">WONS LINEN</p>
          <p className="footer-manifesto">
            {t("Linen, at")}
            <br />
            <em>{t("your own pace.")}</em>
          </p>
          <ul className="footer-social" aria-label={t("Follow WONS")}>
            {socialLinks.map(({ label, href, Icon }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon /></a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-column">
          <p className="eyebrow">{t("THE COLLECTION")}</p>
          {storefrontCollections.map(({ label, href }) => (
            <Link href={href} key={href}>{t(label)} <Arrow /></Link>
          ))}
        </div>
        <div className="footer-column">
          <p className="eyebrow">{t("A LITTLE MORE")}</p>
          <Link href="/information/our-story">{t("Our story")}</Link>
          <Link href="/information/client-care">{t("Client care")}</Link>
          {storefrontEditorial.map(({ href, label }) => <Link href={href} key={href}>{t(label)}</Link>)}
        </div>
        <nav className="footer-column footer-policies" aria-labelledby="footer-policies-title">
          <p className="eyebrow" id="footer-policies-title">{t("POLICIES")}</p>
          {Object.values(policyLinks).map((policy) => <Link key={policy.href} href={policy.href}>{locale === "zh" ? t(policy.en) : policy[locale]}</Link>)}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} WONS LINEN</span>
        <span>
          {ordersOpen ? t("Free shipping within Vietnam") : ordersPaused ? t("Orders are paused for now") : t("Collection preview · Illustrative styles & prices")}
        </span>
        <span>{locale.toUpperCase()} / {currency}{currency === "USD" && " · " + t("Estimated prices")}</span>
      </div>
    </footer>
  );
}
