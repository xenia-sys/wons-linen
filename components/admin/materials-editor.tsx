"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAdminLanguage } from "./admin-language";
import { adminFetch } from "../../lib/admin-browser";
import { parsePalette, type Palette, type Shade } from "../../lib/materials";
import { storefrontImageUrl } from "../../lib/storefront-images";
import { prepareImage } from "../../lib/prepare-image";

type Draft = Shade & { key: number; file?: File };
type Form = Omit<Palette, "shades"> & { shades: Draft[]; revision: number };

function draft(palette: Palette, revision: number): Form {
  return { ...palette, revision, shades: palette.shades.map((shade, key) => ({ ...shade, key })) };
}

function Preview({ item }: { item: Draft }) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!item.file) return;
    const url = URL.createObjectURL(item.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [item.file]);
  const { src, position, alt } = item.photo;
  const url = src.startsWith("materials/") ? storefrontImageUrl(src) : src;
  return <div style={{ position: "relative", aspectRatio: "1" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={item.file && preview ? preview : url} alt={alt}
      style={{ width: "100%", height: "100%", position: "absolute", objectFit: "cover", objectPosition: position }} />
    <span aria-hidden="true" style={{ position: "absolute", bottom: "6%", right: "5%", width: "23%", aspectRatio: "1",
      backgroundColor: item.hex, backgroundImage: "url(/editorial/linen-weave-detail.webp)", backgroundSize: "720px 720px",
      backgroundPosition: "center", backgroundBlendMode: "multiply", boxShadow: "0 3px 10px #0003" }} />
  </div>;
}

export function MaterialsEditor() {
  const { locale, t, errorText } = useAdminLanguage();
  const tr = (en: string, vi: string) => locale === "vi" ? vi : en;
  const [form, setForm] = useState<Form>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    adminFetch("/materials", { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setForm(draft(result.palette, result.revision));
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, []);

  function edit(changes: Partial<Form>) {
    setForm(current => current && { ...current, ...changes });
    setSaved(false);
    setDirty(true);
    setError("");
  }

  async function publish(event: FormEvent) {
    event.preventDefault();
    if (!form || busy) return;
    setError("");
    setBusy(true);
    try {
      const palette = parsePalette(form);
      for (const [index, shade] of form.shades.entries()) {
        if (!shade.file) continue;
        const body = new FormData();
        body.set("file", await prepareImage(shade.file));
        const result = await adminFetch("/materials", { method: "POST", body });
        palette.shades[index].photo.src = result.src;
      }
      const result = await adminFetch("/materials", { method: "PUT",
        body: JSON.stringify({ palette, revision: form.revision }) });
      setForm(draft(result.palette, result.revision));
      setSaved(true);
      setDirty(false);
    } catch (reason) {
      setError(reason instanceof Error && !reason.message.startsWith("Invalid ")
        ? reason.message : "Check the palette fields and use unique shade names.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="admin-page-heading">
      <div><p className="eyebrow">{t("OWNER TOOLS")}</p><h1>{t("MATERIALS & COLOUR")}</h1>
        <p>{tr("Write in English. Saving publishes all six shades to the homepage.",
          "Nhập nội dung bằng tiếng Anh. Khi lưu, cả 6 màu sẽ được cập nhật trên trang chủ.")}</p></div>
      <a className="underlined-link" href="/#fabric-palette" target="_blank" rel="noreferrer">{t("View homepage →")}</a>
    </div>
    {!form ? error ? <p role="alert">{errorText(error)} <button onClick={() => location.reload()}>{t("Try again")}</button></p>
      : <p role="status">{tr("Loading…", "Đang tải…")}</p> :
    <form onSubmit={publish}>
      <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="admin-panel admin-cover-card" style={{ marginBottom: 20 }}>
          <label>{tr("Section label", "Nhãn chuyên mục")}<input required maxLength={60} value={form.label} onChange={e => edit({ label: e.target.value })} /></label>
          <label>{tr("Heading", "Tiêu đề")}<input required maxLength={90} value={form.title} onChange={e => edit({ title: e.target.value })} /></label>
          <label>{tr("Palette note", "Ghi chú cuối bảng màu")}<textarea required maxLength={400} value={form.footer} onChange={e => edit({ footer: e.target.value })} /></label>
        </div>
        <div className="admin-cover-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
          {form.shades.map((item, i) => {
            const update = (changes: Partial<Draft>) => edit({ shades: form.shades.map(s => s === item ? { ...s, ...changes } : s) });
            const move = (j: number) => {
              const shades = [...form.shades];
              [shades[i], shades[j]] = [shades[j], shades[i]];
              edit({ shades });
            };
            return <section className="admin-panel admin-cover-card" key={item.key} aria-label={item.name}>
              <h2>{String(i + 1).padStart(2, "0")} · {item.name}</h2>
              <div className="admin-actions">
                <button type="button" disabled={!i} onClick={() => move(i - 1)}>← {tr("Earlier", "Đưa lên")}</button>
                <button type="button" disabled={i === form.shades.length - 1} onClick={() => move(i + 1)}>{tr("Later", "Đưa xuống")} →</button>
              </div>
              <Preview item={item} />
              <label className="admin-upload-label">{t("Change image")}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (file.size > 20000000) return setError("Choose a JPG, PNG, WebP or AVIF image smaller than 20 MB.");
                  update({ file });
                }} />
              </label>
              {item.file && <button type="button" onClick={() => update({ file: undefined })}>{tr("Undo photo change", "Bỏ ảnh vừa chọn")}</button>}
              <label>{tr("Vertical focus", "Vị trí ảnh theo chiều dọc")}
                <input type="range" min={0} max={100} value={parseInt(item.photo.position.split(" ")[1], 10)}
                  onChange={e => update({ photo: { ...item.photo, position: "50% " + e.target.value + "%" } })} /></label>
              <label>{t("Image description")}<input required maxLength={300} value={item.photo.alt}
                onChange={e => update({ photo: { ...item.photo, alt: e.target.value } })} /></label>
              <label>{tr("Shade name", "Tên màu")}<input required maxLength={60} value={item.name} onChange={e => update({ name: e.target.value })} /></label>
              <div style={{ display: "grid", gridTemplateColumns: "65px 1fr", gap: 12 }}>
                <label>{tr("Colour", "Màu")}<input type="color" style={{ padding: 2, height: 42 }} value={/^#[a-f0-9]{6}$/i.test(item.hex) ? item.hex : "#ffffff"}
                  onChange={e => update({ hex: e.target.value })} /></label>
                <label>HEX<input required pattern="#[a-fA-F0-9]{6}" maxLength={7} placeholder="#D8CEBE" value={item.hex} onChange={e => update({ hex: e.target.value })} /></label>
              </div>
              <label>{tr("Material", "Chất liệu")}<input required maxLength={60} value={item.material} onChange={e => update({ material: e.target.value })} /></label>
              <label>{tr("Weight (GSM)", "Định lượng (GSM)")}<input type="number" min={1} max={9999} required value={item.gsm || ""} onChange={e => update({ gsm: Number(e.target.value) })} /></label>
              <label>{tr("Shade description", "Mô tả màu")}<textarea required maxLength={300} rows={3} value={item.note} onChange={e => update({ note: e.target.value })} /></label>
            </section>;
          })}
        </div>
      </fieldset>
      <div className="admin-panel admin-actions" style={{ marginTop: 18 }}>
        <button className="button dark" type="submit" disabled={busy || !dirty}>{busy ? t("Publishing…") : tr("Save & publish", "Lưu và đăng")}</button>
        {saved && <p role="status">{t("Changes are live on the storefront.")}</p>}
        {error && <p className="admin-error" role="alert">{errorText(error)}</p>}
      </div>
    </form>}
  </>;
}
