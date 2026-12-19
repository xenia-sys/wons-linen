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
  const { currency } = useDisplayCurrency();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <p className="eyebrow">WONS LINEN</p>
          <p className="footer-manifesto">
            Linen, at
            <br />
            <em>your own pace.</em>
          </p>
          <ul className="footer-social" aria-label="Follow WONS">
            {socialLinks.map(({ label, href, Icon }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon /></a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-column">
          <p className="eyebrow">THE COLLECTION</p>
          {storefrontCollections.map(({ label, href }) => (
            <Link href={href} key={href}>{label} <Arrow /></Link>
          ))}
        </div>
        <div className="footer-column">
          <p className="eyebrow">A LITTLE MORE</p>
          <Link href="/information/our-story">Our story</Link>
          <Link href="/information/client-care">Client care</Link>
          {storefrontEditorial.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
        </div>
        <nav className="footer-column footer-policies" aria-labelledby="footer-policies-title">
          <p className="eyebrow" id="footer-policies-title">POLICIES</p>
          {Object.values(policyLinks).map(({ href, en }) => <Link key={href} href={href}>{en}</Link>)}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} WONS LINEN</span>
        <span>
          {ordersOpen ? "Free shipping within Vietnam" : ordersPaused ? "Orders are paused for now" : "Collection preview · Illustrative styles & prices"}
        </span>
        <span>{currency === "USD" ? "EN / USD · Estimated prices" : "EN / VND"}</span>
      </div>
    </footer>
  );
}
