"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminFetch, AdminRequestError } from "../../lib/admin-browser";
import { journalCoverChoices, journalLimits, journalSlug, type JournalPost } from "../../lib/journal";
import { prepareImage } from "../../lib/prepare-image";
import { useAdminLanguage } from "./admin-language";

type ListPost = Pick<JournalPost, "slug" | "title" | "status">;
const adminPath = "/admin/journal";
const empty: JournalPost = {
  slug: "", title: "", excerpt: "", body: "", cover: null, cover_alt: "", cover_y: 50,
  status: "draft", source_url: null, version: 0,
};
const statusLabel = (status: JournalPost["status"]) => status === "published" ? "Published" : "Draft";
function message(cause: unknown, fallback: string) { return cause instanceof Error ? cause.message : fallback; }

export function JournalList() {
  const { t, errorText } = useAdminLanguage();
  const [posts, setPosts] = useState<ListPost[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    void adminFetch("/journal", { signal: controller.signal })
      .then((data: { posts: ListPost[] }) => { if (!controller.signal.aborted) setPosts(data.posts); })
      .catch(cause => { if (!controller.signal.aborted) setError(message(cause, "The Journal could not be loaded. Try again.")); });
    return () => controller.abort();
  }, [refresh]);
  return <>
    <header className="admin-page-heading">
      <div>
        <p className="eyebrow">{t("OWNER TOOLS")}</p>
        <h1>WONS Journal</h1>
        <p>{t("Write, edit and publish English articles for the storefront.")}</p>
      </div>
      <Link className="button dark" href={`${adminPath}/new`}>{t("New article")}</Link>
    </header>
    {!posts && !error && <p role="status">{t("Loading articles…")}</p>}
    {error && <div className="admin-panel">
      <p className="admin-error" role="alert">{errorText(error)}</p>
      <button type="button" className="button" onClick={() => setRefresh(n => n + 1)}>{t("Try again")}</button>
    </div>}
    {posts && <section className="admin-panel admin-journal-list">
      {posts.length === 0 && <p>{t("No Journal articles yet.")}</p>}
      {posts.map(post => <div className="admin-journal-row" key={post.slug}>
        <div><Link href={`${adminPath}/${post.slug}`}>{post.title}</Link><p className="admin-help">{t(statusLabel(post.status))}</p></div>
        <Link className="button" aria-label={`${t("Edit article")}: ${post.title}`} href={`${adminPath}/${post.slug}`}>{t("Edit article")}</Link>
      </div>)}
    </section>}
  </>;
}

export function JournalEditor({ slug }: { slug: string | null }) {
  const { t, errorText } = useAdminLanguage();
  const router = useRouter();
  const [draft, setDraft] = useState<JournalPost | null>(slug ? null : empty);
  const [preview, setPreview] = useState<string | null>(null);
  const [savedStatus, setSavedStatus] = useState<JournalPost["status"]>("draft");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const path = slug ? `/journal?slug=${encodeURIComponent(slug)}` : "/journal";

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setError("");
    setNotice("");
    void adminFetch(path, { signal: controller.signal }).then((data: { post: JournalPost; preview: string | null }) => {
      if (controller.signal.aborted) return;
      setDraft(data.post);
      setPreview(data.preview);
      setSavedStatus(data.post.status);
      setConflict(false);
    }).catch(cause => { if (!controller.signal.aborted) setError(message(cause, "The Journal could not be loaded. Try again.")); });
    return () => controller.abort();
  }, [path, slug, refresh]);

  function set<K extends keyof JournalPost>(key: K, value: JournalPost[K]) {
    setDraft(post => post ? { ...post, [key]: value } : post);
    setNotice("");
    if (!conflict) setError("");
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || busy || conflict) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data: { post: JournalPost; preview: string | null } = await adminFetch(path, {
        method: slug ? "PATCH" : "POST", body: JSON.stringify(draft),
      });
      if (!slug) { router.replace(`${adminPath}/${data.post.slug}`); return; }
      setDraft(data.post);
      setPreview(data.preview);
      setSavedStatus(data.post.status);
      setNotice(data.post.status === "published" ? "The article is live." : "Draft saved.");
    } catch (cause) {
      if (slug && cause instanceof AdminRequestError && cause.status === 409) setConflict(true);
      setError(message(cause, "The article could not be saved. Try again."));
    } finally { setBusy(false); }
  }
  async function upload(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const body = new FormData();
      body.append("file", await prepareImage(file));
      const data: { cover: string; preview: string | null } = await adminFetch("/journal/cover", { method: "POST", body });
      set("cover", data.cover);
      setPreview(data.preview);
    } catch (cause) { setError(message(cause, "The cover photo could not be uploaded. Try again.")); }
    finally { setBusy(false); }
  }

  const asset = journalCoverChoices.find(([value]) => value === draft?.cover)?.[0];
  const coverPreview = asset ?? preview;
  const published = draft?.status === "published";
  return <>
    <header className="admin-page-heading">
      <div>
        <Link href={adminPath} className="underlined-link">← WONS Journal</Link>
        <h1>{t(slug ? "Edit article" : "New article")}</h1>
      </div>
      {slug && savedStatus === "published" && <a className="button" href={`/journal/${slug}`} target="_blank" rel="noopener noreferrer">{t("View live page ↗")}</a>}
    </header>
    {!draft && !error && <p role="status">{t("Loading articles…")}</p>}
    {!draft && error && <div className="admin-panel">
      <p className="admin-error" role="alert">{errorText(error)}</p>
      <button type="button" className="button" onClick={() => setRefresh(n => n + 1)}>{t("Try again")}</button>
    </div>}
    {draft && <form className="admin-panel admin-information-editor admin-journal-form" onSubmit={save}>
      <fieldset disabled={busy}>
        <label>{t("Article title")}<input required value={draft.title} maxLength={journalLimits.title} onChange={e => set("title", e.target.value)} /></label>
        <label>{t("Article URL")}<input value={draft.slug} readOnly={!!slug} maxLength={100}
          placeholder={journalSlug(draft.title) || "your-article-title"} onChange={e => set("slug", e.target.value)} /></label>
        {!slug && <p className="admin-help">{t("Leave the URL blank to use the title. The URL stays fixed after the first save.")}</p>}
        <label>{t("Article summary")}<textarea rows={2} required={published} maxLength={journalLimits.excerpt} value={draft.excerpt} onChange={e => set("excerpt", e.target.value)} /></label>
        <label>{t("Article text")}<textarea rows={14} required={published} maxLength={journalLimits.body} value={draft.body}
          aria-describedby="journal-body-help" onChange={e => set("body", e.target.value)} /></label>
        <p className="admin-help" id="journal-body-help">{t("Leave a blank line between paragraphs. Start a heading with ## followed by a space.")}</p>
        <label>{t("Further reading link (optional)")}<input type="url" value={draft.source_url ?? ""} maxLength={journalLimits.source_url}
          onChange={e => set("source_url", e.target.value || null)} /></label>
        {coverPreview && <div className="admin-journal-cover">
          <Image src={coverPreview} alt={draft.cover_alt} fill unoptimized style={{ objectFit: "cover", objectPosition: `50% ${draft.cover_y}%` }} />
        </div>}
        <label>{t("Choose a WONS photo")}<select value={asset ?? (draft.cover ? "uploaded" : "")} onChange={e => {
          set("cover", e.target.value || null); setPreview(null);
        }}>
          <option value="">{t("No cover selected")}</option>
          {draft.cover && !asset && <option value="uploaded" disabled>{t("Uploaded cover")}</option>}
          {journalCoverChoices.map(([url, label]) => <option key={url} value={url}>{t(label)}</option>)}
        </select></label>
        <label>{t("Upload a cover photo")}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e => {
            const file = e.currentTarget.files?.[0]; e.currentTarget.value = ""; void upload(file);
          }} />
        </label>
        <label>{t("Cover photo description")}<input required={published} maxLength={journalLimits.cover_alt} value={draft.cover_alt}
          onChange={e => set("cover_alt", e.target.value)} /></label>
        <label>{t("Cover vertical position")}<input type="range" min="0" max="100" value={draft.cover_y}
          onChange={e => set("cover_y", Number(e.target.value))} /></label>
        <label>{t("Article visibility")}<select value={draft.status} onChange={e => set("status", e.target.value === "published" ? "published" : "draft")}>
          <option value="draft">{t("Draft")}</option><option value="published">{t("Published")}</option>
        </select></label>
        <p className="admin-help">{t("Drafts and their uploaded covers are visible only to the Owner.")}</p>
      </fieldset>
      {error && <p className="admin-error" role="alert">{errorText(error)}</p>}
      {notice && <p className="admin-success" role="status">{t(notice)}</p>}
      <div className="admin-actions">
        {conflict && <button type="button" className="button" onClick={() => setRefresh(n => n + 1)}>{t("Reload latest content")}</button>}
        <button type="submit" className="button dark" disabled={busy || conflict}>{t(busy ? "Working…" : published ? "Publish article" : "Save draft")}</button>
      </div>
    </form>}
  </>;
}
