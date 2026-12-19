"use client";

import { useState } from "react";
import Image from "next/image";
import { fabricShades } from "../lib/editorial";
import styles from "./editorial.module.css";

export function FabricPalette() {
  const [selected, setSelected] = useState(0);
  const shade = fabricShades[selected];
  const total = fabricShades.length;
  const move = (offset: number) => setSelected(index => (index + offset + total) % total);

  return (
    <section id="fabric-palette" className={styles.fabric} aria-labelledby="fabric-title">
      <div className={styles.fabricInner}>
        <div className={styles.fabricMedia}>
          <div className={styles.fabricPhoto} style={{ backgroundColor: shade.hex }}>
            <Image src={shade.photo.src} alt={shade.photo.alt} fill
              sizes="(max-width: 700px) 90vw, (max-width: 1570px) 47vw, 700px"
              style={{ objectPosition: shade.photo.position }} />
          </div>
          <div className={styles.swatch} style={{ backgroundColor: shade.hex }} aria-hidden="true">
            <Image src="/editorial/linen-weave.webp" alt="" fill sizes="140px" />
          </div>
        </div>
        <div className={styles.fabricCopy}>
          <p className="eyebrow">MATERIALS &amp; COLOUR</p>
          <h2 id="fabric-title">The Linen Palette</h2>
          <div className={styles.shadeDetails} aria-live="polite" aria-atomic="true">
            <h3>{shade.name}</h3>
            <p className={styles.gsm}>{shade.gsm} GSM · LINEN</p>
            <p>{shade.note}</p>
          </div>
          <div className={styles.shades} role="group" aria-label="Choose a linen shade">
            {fabricShades.map(({ name, hex }, index) => (
              <button key={name} type="button" aria-label={name} title={name}
                aria-pressed={selected === index} onClick={() => setSelected(index)}>
                <span style={{ backgroundColor: hex }} />
              </button>
            ))}
          </div>
          <div className={styles.palettePager}>
            <button type="button" aria-label="Previous shade" onClick={() => move(-1)}>‹</button>
            <span aria-hidden="true">{String(selected + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <button type="button" aria-label="Next shade" onClick={() => move(1)}>›</button>
          </div>
          <p className={styles.fabricNote}>A guide to our palette. See each product for its available colours and fabric details.</p>
        </div>
      </div>
    </section>
  );
}
