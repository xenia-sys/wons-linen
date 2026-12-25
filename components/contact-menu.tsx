"use client";
import { useDisplayCurrency } from "./display-currency-provider";
import { htmlLanguage } from "../lib/store-region";

import { useEffect, useRef, useState } from "react";
import { socialProfiles, storeAddress } from "../lib/store-identity";
import styles from "./contact-menu.module.css";

const directions = "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(`WONS Fashion, ${storeAddress.streetAddress}, ${storeAddress.addressLocality}`);

function BackToTop() {
  const { t } = useDisplayCurrency();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 360);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  function scrollUp() {
    document.getElementById("main")?.focus({ preventScroll: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }

  return <button type="button" className={styles.backToTop} aria-label={t("Back to top")}
    disabled={!visible} aria-hidden={!visible} onClick={scrollUp}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  </button>;
}

export function ContactMenu() {
  const { t, locale } = useDisplayCurrency();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && !wrap.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return <div ref={wrap} lang={htmlLanguage(locale)} className={styles.wrap}>
    <button ref={button} type="button" aria-expanded={open} aria-controls="contact-options"
      className={styles.btn} onClick={() => setOpen(value => !value)}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <line x1="8" y1="9" x2="16" y2="9" />
        <line x1="8" y1="13" x2="13" y2="13" />
      </svg>
      <span className={styles.label}>{t("Contact")}</span>
    </button>
    {!open && <BackToTop />}
    <section id="contact-options" className={styles.popover} hidden={!open} aria-labelledby="contact-title">
      <div className={styles.head}>
        <div>
          <div className={styles.title} id="contact-title">{t("Contact WONS LINEN")}</div>
          <div className={styles.sub}>{t("Daily support · 9 AM – 9 PM (GMT+7)")}</div>
        </div>
        <button type="button" className={styles.close} onClick={close} aria-label={t("Close contact menu")}>×</button>
      </div>
      <div className={styles.list}>
        <a className={styles.item} href="https://zalo.me/0912562991" target="_blank" rel="noopener noreferrer" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>
          <span>{t("Message us on Zalo")}</span>
        </a>
        <a className={styles.item} href="https://wa.me/84912562991" target="_blank" rel="noopener noreferrer" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M3 21l1.3-4.6A9.4 9.4 0 1 1 7.6 20L3 21Z" />
            <path fill="currentColor" stroke="none" d="M8.4 6.8c.3 0 .6 0 .8.5l1 2.2c.1.3 0 .5-.2.8l-.8 1c.9 1.6 2 2.6 3.9 3.4l1-1.2c.2-.3.5-.3.8-.2l2.1 1c.3.2.4.3.4.6 0 1.5-1.4 2.5-2.8 2.4-3.4-.4-8.1-4.5-8.1-7.8 0-1.2.9-2.7 1.9-2.7Z" />
          </svg>
          <span>{t("Message us on WhatsApp")}</span>
        </a>
        <a className={styles.item} href={socialProfiles.facebook} target="_blank" rel="noopener noreferrer" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 3h-3a4 4 0 0 0-4 4v3H5.5v3.5H8V21h3.5v-7.5h3l.8-3.5h-3.8V7.2c0-.7.5-1.2 1.2-1.2H15V3Z"/></svg>
          <span>Facebook / Messenger</span>
        </a>
        <a className={styles.item} href={socialProfiles.instagram} target="_blank" rel="noopener noreferrer" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/></svg>
          <span>Instagram @wons_linen</span>
        </a>
        <a className={styles.item} href="tel:+84912562991" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>
          <span>{t("Call +84 912 562 991")}</span>
        </a>
        <a className={styles.item} href={directions} target="_blank" rel="noopener noreferrer" onClick={close}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>{t("Find our store at 115 Trần Huy Liệu")}</span>
        </a>
      </div>
    </section>
  </div>;
}
