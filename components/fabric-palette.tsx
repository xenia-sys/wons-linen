"use client";
import { useDisplayCurrency } from "./display-currency-provider";

import { createFabricCurl } from "./fabric-curl";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Palette } from "../lib/materials";
import { storefrontImageUrl } from "../lib/storefront-images";
import styles from "./editorial.module.css";

export function FabricPalette({ palette }: { palette: Palette }) {
  const { t } = useDisplayCurrency();
  const fabricShades = palette.shades;
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const loaded = useRef(new Set<number>());
  const requested = useRef(0);
  const shade = fabricShades[selected];
  const total = fabricShades.length;
  const canvas = useRef<HTMLCanvasElement>(null);
  const curl = useRef<ReturnType<typeof createFabricCurl> | null>(null);

  useEffect(() => {
    if (!canvas.current || !canvas.current.getContext("2d")) return;
    const renderer = createFabricCurl(canvas.current);
    renderer.init(fabricShades[requested.current].hex);
    curl.current = renderer;
    return () => {
      renderer.stop();
      curl.current = null;
    };
  }, [fabricShades]);

  function choose(index: number) {
    if (index === selected) return;
    const backward = (index < selected && !(selected === total - 1 && index === 0))
      || (selected === 0 && index === total - 1);
    curl.current?.flip(shade.hex, fabricShades[index].hex, backward);
    requested.current = index;
    if (loaded.current.has(index)) setShown(index);
    setSelected(index);
  }

  const move = (offset: number) => choose((selected + offset + total) % total);

  return (
    <section id="fabric-palette" className={styles.fabric} aria-labelledby="fabric-title">
      <div className={styles.fabricInner}>
        <div className={styles.fabricMedia}>
          <div className={styles.fabricPhoto} style={{ backgroundColor: fabricShades[shown].hex }}>
            {fabricShades.map(({ photo }, index) => (
              <Image key={index} src={photo.src.startsWith("materials/") ? storefrontImageUrl(photo.src) : photo.src} alt={shown === index ? photo.alt : ""} fill
                loading="lazy" fetchPriority={index === selected ? "auto" : "low"}
                sizes="(max-width: 700px) 90vw, (max-width: 1570px) 47vw, 700px"
                style={{ objectPosition: photo.position }}
                data-active={index === shown}
                onLoad={() => {
                  loaded.current.add(index);
                  if (requested.current === index) setShown(index);
                }}
                onError={() => {
                  loaded.current.delete(index);
                  // Keep the last valid photo if this asset fails.
                }} />
            ))}
          </div>
          <button type="button" className={styles.swatch} aria-label={t("Next linen shade")} onClick={() => move(1)}>
            <canvas ref={canvas} hidden aria-hidden="true" />
            <span className={styles.swatchCloth} style={{ backgroundColor: shade.hex }} />
          </button>
        </div>
        <div className={styles.fabricCopy}>
          <p className="eyebrow">{t(palette.label)}</p>
          <h2 id="fabric-title">{t(palette.title)}</h2>
          <div className={styles.shadeDetails} aria-live="polite" aria-atomic="true">
            <h3>{t(shade.name)}</h3>
            <p className={styles.gsm}>{shade.gsm} GSM · {t(shade.material)}</p>
            <p>{t(shade.note)}</p>
          </div>
          <div className={styles.shades} role="group" aria-label={t("Choose a linen shade")}>
            {fabricShades.map(({ name, hex }, index) => (
              <button key={name} type="button" aria-label={t(name)} title={t(name)}
                aria-pressed={selected === index} onClick={() => choose(index)}>
                <span style={{ backgroundColor: hex }} />
              </button>
            ))}
          </div>
          <div className={styles.palettePager}>
            <button type="button" aria-label={t("Previous shade")} onClick={() => move(-1)}>‹</button>
            <span aria-hidden="true">{String(selected + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <button type="button" aria-label={t("Next shade")} onClick={() => move(1)}>›</button>
          </div>
          <p className={styles.fabricNote}>{t(palette.footer)}</p>
        </div>
      </div>
    </section>
  );
}
