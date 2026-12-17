"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { adminFetch } from "../../lib/admin-browser";
import {
  blankBirthday, blankCustomer, crmLimits, crmSearch, customerSegments,
  type BirthdayDraft, type BirthdayRecord, type CustomerDraft, type CustomerRecord,
} from "../../lib/admin-customers";
import { useAdminLanguage } from "./admin-language";
import { useStaff } from "./admin-shell";

type Data = { customers: CustomerRecord[]; birthdays: BirthdayRecord[] };
type Editor = { kind: "customer"; record?: CustomerRecord } | { kind: "birthday"; record?: BirthdayRecord };

function useMonths() {
  const { locale } = useAdminLanguage();
  const formatter = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, i) => formatter.format(Date.UTC(2026, i, 1)));
}

function Field({ label, value, change, max, required, rows, phone }: {
  label: string; value: string; change: (v: string) => void; max: number; required?: boolean; rows?: number; phone?: boolean;
}) {
  return <label>{label}{rows
    ? <textarea rows={rows} maxLength={max} required={required} value={value} onChange={e => change(e.target.value)} />
    : <input type={phone ? "tel" : "text"} maxLength={max} required={required} value={value} onChange={e => change(e.target.value)} />}
  </label>;
}

function CustomerFields({ draft, set }: { draft: CustomerDraft; set: (v: CustomerDraft) => void }) {
  const { t } = useAdminLanguage();
  return <>
    <div className="crm-fields">
      <Field label={t("Customer name")} value={draft.full_name} change={full_name => set({ ...draft, full_name })} max={crmLimits.name} required />
      <label>{t("Customer group")}<select value={draft.segment} onChange={e => set({ ...draft, segment: e.target.value === "international" ? "international" : "domestic" })}>
        {Object.entries(customerSegments).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
      </select></label>
      <Field label={t("Phone number")} value={draft.phone} change={phone => set({ ...draft, phone })} max={crmLimits.phone} phone />
      <Field label={t("Birthday")} value={draft.birthday} change={birthday => set({ ...draft, birthday })} max={crmLimits.birthday} />
      <Field label={t("Clothing size")} value={draft.size_notes} change={size_notes => set({ ...draft, size_notes })} max={crmLimits.size} />
      <Field label={t("Age group")} value={draft.age_group} change={age_group => set({ ...draft, age_group })} max={crmLimits.age} />
    </div>
    <Field label={t("Customer notes")} value={draft.profile_notes} change={profile_notes => set({ ...draft, profile_notes })} max={crmLimits.notes} rows={4} />
    <section className="crm-purchases" aria-label={t("Purchase history")}>
      <h3>{t("Purchase history")}</h3>
      <p className="crm-muted">{t("Record past purchases and sizes from in-store or offline sales.")}</p>
      {draft.purchases.map((purchase, i) => <div className="crm-purchase" key={i}>
        <Field label={t("Purchase {number}", { number: i + 1 })} value={purchase.description} max={crmLimits.purchase} rows={2}
          change={description => set({ ...draft, purchases: draft.purchases.map((p, j) => i === j ? { ...p, description } : p) })} />
        <Field label={t("Clothing size")} value={purchase.size} max={crmLimits.size}
          change={size => set({ ...draft, purchases: draft.purchases.map((p, j) => i === j ? { ...p, size } : p) })} />
        <button type="button" className="button" aria-label={t("Remove purchase {number}", { number: i + 1 })}
          onClick={() => set({ ...draft, purchases: draft.purchases.filter((_, j) => j !== i) })}>{t("Remove")}</button>
      </div>)}
      <button type="button" className="button" disabled={draft.purchases.length >= crmLimits.purchases}
        onClick={() => set({ ...draft, purchases: [...draft.purchases, { description: "", size: "" }] })}>{t("Add purchase")}</button>
    </section>
  </>;
}

function BirthdayFields({ draft, set, customers }: { draft: BirthdayDraft; set: (v: BirthdayDraft) => void; customers: CustomerRecord[] }) {
  const { t } = useAdminLanguage();
  const months = useMonths();
  return <>
    <div className="crm-fields">
      <Field label={t("Customer name")} value={draft.full_name} change={full_name => set({ ...draft, full_name })} max={crmLimits.name} required />
      <Field label={t("Birthday")} value={draft.birthday} change={birthday => set({ ...draft, birthday })} max={crmLimits.birthday} required />
      <label>{t("Month")}<select value={draft.month} onChange={e => set({ ...draft, month: Number(e.target.value) })}>
        {months.map((month, i) => <option key={i} value={i + 1}>{month}</option>)}
      </select></label>
      <label>{t("Linked profile")}<select value={draft.customer_id ?? ""} onChange={e => {
        const customer = customers.find(c => c.id === e.target.value);
        set({ ...draft, customer_id: customer?.id ?? null, full_name: draft.full_name || customer?.full_name || "" });
      }}>
        <option value="">{t("No linked profile")}</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} · {t(customerSegments[c.segment])}{c.source_row ? ` · ${t("Source row {number}", { number: c.source_row })}` : (c.phone ? ` · ${c.phone}` : "")}</option>)}
      </select></label>
    </div>
    <Field label={t("Notes")} value={draft.notes} change={notes => set({ ...draft, notes })} max={crmLimits.notes} rows={4} />
  </>;
}

function RecordEditor({ editor, customers, onClose, onSave }: {
  editor: Editor; customers: CustomerRecord[]; onClose: () => void;
  onSave: (kind: Editor["kind"], result: CustomerRecord | BirthdayRecord) => void;
}) {
  const { t, errorText } = useAdminLanguage();
  const [customer, setCustomer] = useState<CustomerDraft>(() => editor.kind === "customer" && editor.record ? editor.record : blankCustomer);
  const [birthday, setBirthday] = useState<BirthdayDraft>(() => editor.kind === "birthday" && editor.record ? editor.record : blankBirthday);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError("");
    try {
      const { record } = await adminFetch("/customers", {
        method: editor.record ? "PATCH" : "POST",
        body: JSON.stringify({ kind: editor.kind, id: editor.record?.id, version: editor.record?.version, data: editor.kind === "customer" ? customer : birthday }),
      });
      onSave(editor.kind, record);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This record could not be saved. Please try again.");
    } finally { setSaving(false); }
  }

  return <form className="admin-panel crm-editor" onSubmit={save} aria-labelledby="crm-editor-title">
    <h2 tabIndex={-1} ref={title} id="crm-editor-title">{t(editor.kind === "customer" ? editor.record ? "Edit customer" : "Add customer" : editor.record ? "Edit birthday" : "Add birthday")}</h2>
    {editor.record?.source_row && <p className="crm-muted">{t("Source row {number}", { number: editor.record.source_row })}</p>}
    <fieldset disabled={saving} className="crm-fieldset">
      {editor.kind === "customer" ? <CustomerFields draft={customer} set={setCustomer} /> : <BirthdayFields draft={birthday} set={setBirthday} customers={customers} />}
    </fieldset>
    {error && <p className="admin-error" role="alert">{errorText(error)}</p>}
    <div className="admin-actions">
      <button type="submit" className="button dark" disabled={saving}>{t(saving ? "Saving…" : "Save")}</button>
      <button type="button" className="button" disabled={saving} onClick={onClose}>{t("Cancel")}</button>
    </div>
  </form>;
}

export function Customers() {
  const { t, errorText } = useAdminLanguage();
  const canCreate = useStaff().role === "owner";
  const months = useMonths();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [view, setView] = useState<"customer" | "birthday">("customer");
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("");
  const [month, setMonth] = useState(0);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    setError("");
    void adminFetch("/customers", { signal: abort.signal }).then((result: Data) => {
      if (!abort.signal.aborted) setData(result);
    }).catch((cause: unknown) => {
      if (!abort.signal.aborted) setError(cause instanceof Error ? cause.message : "Customer records could not be loaded.");
    });
    return () => abort.abort();
  }, [refresh]);

  const matches = (s: string) => crmSearch(s).includes(crmSearch(search));
  const customers = data?.customers.filter(c => (!segment || c.segment === segment) && matches(`${c.full_name} ${c.phone}`)).sort((a, b) =>
    a.segment.localeCompare(b.segment) || (a.source_row ?? 0) - (b.source_row ?? 0)) ?? [];
  const birthdays = data?.birthdays.filter(b => (!month || month === b.month) && matches(b.full_name)).sort((a, b) => a.month - b.month || (a.source_row ?? 9999) - (b.source_row ?? 9999)) ?? [];
  const open = (next: Editor) => {
    if (!next.record && !canCreate) return;
    setNotice(""); setEditor(next);
  };
  function saved(kind: Editor["kind"], result: CustomerRecord | BirthdayRecord) {
    setData(current => {
      if (!current) return current;
      const update = <T extends { id: string }>(rows: T[], item: T) => rows.some(r => r.id === item.id) ? rows.map(r => r.id === item.id ? item : r) : [item, ...rows];
      return kind === "customer" ? { ...current, customers: update(current.customers, result as CustomerRecord) }
        : { ...current, birthdays: update(current.birthdays, result as BirthdayRecord) };
    });
    setEditor(null); setNotice("Record saved.");
  }
  return <section className="crm-page" aria-labelledby="customers-title">
    <header className="admin-page-heading">
      <div><p className="eyebrow">{t("STORE OPERATIONS")}</p><h1 id="customers-title">{t("Customers")}</h1>
        <p>{t("Manage customer profiles, past purchases and birthdays.")}</p></div>
      {canCreate && data && !editor && <button type="button" className="button dark" onClick={() => open({ kind: view })}>{t(view === "customer" ? "Add customer" : "Add birthday")}</button>}
    </header>
    {error && <div className="admin-panel"><p role="alert" className="admin-error">{errorText(error)}</p>
      <button className="button" onClick={() => setRefresh(v => v + 1)}>{t("Try again")}</button></div>}
    {!data && !error && <p className="admin-panel" role="status">{t("Loading customers…")}</p>}
    {notice && <p className="admin-success" role="status">{t(notice)}</p>}
    {data && (editor && (editor.record || canCreate) ? <RecordEditor editor={editor} customers={data.customers} onClose={() => setEditor(null)} onSave={saved} /> : <>
      <div className="crm-tabs" aria-label={t("Customers")}>
        {(["customer", "birthday"] as const).map(kind => <button key={kind} type="button" className="button" aria-pressed={kind === view}
          onClick={() => { setView(kind); setSearch(""); setNotice(""); }}>
          {t(kind === "customer" ? "Customer list" : "Birthday calendar")} <span>{kind === "customer" ? data.customers.length : data.birthdays.length}</span>
        </button>)}
      </div>
      <div className="admin-panel crm-list">
        <div className="crm-fields crm-filters">
          <label>{t(view === "customer" ? "Search by name or phone" : "Search by name")}
            <input type="search" value={search} onChange={e => setSearch(e.target.value)} />
          </label>
          {view === "customer" ? <label>{t("Customer group")}<select value={segment} onChange={e => setSegment(e.target.value)}>
            <option value="">{t("All groups")}</option>{Object.entries(customerSegments).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select></label> : <label>{t("Month")}<select value={month} onChange={e => setMonth(Number(e.target.value))}>
            <option value={0}>{t("All months")}</option>{months.map((label, i) => <option key={i} value={i + 1}>{label}</option>)}
          </select></label>}
        </div>
        {view === "customer" ? <>
          <p className="crm-muted" role="status">{t("{count} records", { count: customers.length })}</p>
          {customers.length ? <div className="crm-table-scroll"><table className="crm-table">
            <caption className="sr-only">{t("Customer list")}</caption>
            <thead><tr>{["No.", "Customer name", "Customer group", "Clothing size", "Birthday", "Purchase history", "Actions"].map(x => <th key={x} scope="col">{t(x)}</th>)}</tr></thead>
            <tbody>{customers.map(c => <tr key={c.id}>
              <td>{c.source_number ?? "—"}</td>
              <th scope="row">{c.full_name}{c.phone && <span className="crm-contact">{c.phone}</span>}</th>
              <td>{t(customerSegments[c.segment])}</td><td>{c.size_notes || "—"}</td><td>{c.birthday || "—"}</td><td>{c.purchases.length}</td>
              <td><button className="button" type="button" aria-label={t("Edit {name}", { name: c.full_name })} onClick={() => open({ kind: "customer", record: c })}>{t("Edit")}</button></td>
            </tr>)}</tbody>
          </table></div> : <p>{t("No records match these filters.")}</p>}
        </> : <>
          <p className="crm-muted" role="status">{t("{count} records", { count: birthdays.length })}</p>
          {birthdays.length ? <div className="crm-table-scroll"><table className="crm-table">
            <caption className="sr-only">{t("Birthday calendar")}</caption>
            <thead><tr>{["No.", "Month", "Customer name", "Birthday", "Linked profile", "Actions"].map(x => <th key={x} scope="col">{t(x)}</th>)}</tr></thead>
            <tbody>{birthdays.map(b => {
              const customer = data.customers.find(c => c.id === b.customer_id);
              return <tr key={b.id}><td>{b.source_number ?? "—"}</td><td>{months[b.month - 1]}</td><th scope="row">{b.full_name}</th><td>{b.birthday}</td>
                <td>{customer ? <button type="button" className="underlined-link" onClick={() => open({ kind: "customer", record: customer })}>{t("View profile")}</button>
                  : <span className="crm-muted">{t("No linked profile")}</span>}</td>
                <td><button className="button" type="button" aria-label={t("Edit {name}", { name: b.full_name })} onClick={() => open({ kind: "birthday", record: b })}>{t("Edit")}</button></td>
              </tr>;
            })}</tbody>
          </table></div> : <p>{t("No records match these filters.")}</p>}
        </>}
      </div>
    </>)}
  </section>;
}
