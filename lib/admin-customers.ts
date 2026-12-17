export const customerSegments = { domestic: "Domestic", international: "International" } as const;
export type CustomerSegment = keyof typeof customerSegments;
export type PurchaseNote = { description: string; size: string };
export type CustomerDraft = {
  full_name: string; segment: CustomerSegment; phone: string; birthday: string;
  size_notes: string; age_group: string; profile_notes: string; purchases: PurchaseNote[];
};
export type BirthdayDraft = {
  full_name: string; birthday: string; month: number; notes: string; customer_id: string | null;
};
type ImportOrigin = { source_row: number | null; source_number: number | null };
export type CustomerRecord = CustomerDraft & ImportOrigin & { id: string; version: number };
export type BirthdayRecord = BirthdayDraft & ImportOrigin & { id: string; version: number };

export const customerColumns = "id,version,source_row,source_number,full_name,segment,phone,birthday,size_notes,age_group,profile_notes,purchases";
export const birthdayColumns = "id,version,source_row,source_number,full_name,birthday,month,notes,customer_id";
export const crmLimits = { name: 180, phone: 100, birthday: 200, size: 500, age: 200, notes: 10000, purchase: 2000, purchases: 100 } as const;
export const blankCustomer: CustomerDraft = { full_name: "", segment: "domestic", phone: "", birthday: "", size_notes: "", age_group: "", profile_notes: "", purchases: [] };
export const blankBirthday: BirthdayDraft = { full_name: "", birthday: "", month: 1, notes: "", customer_id: null };
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function asRecord(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid request data.");
  return value as Record<string, unknown>;
}
function field(value: unknown, label: string, limit: number, required = false) {
  const text = typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
  if (required && !text) throw Error(`${label} is required.`);
  if (text.length > limit || /[\u0000-\u0008\u000B-\u001F\u007F]/.test(text)) throw Error(`${label} must contain ${required ? 1 : 0}–${limit} characters.`);
  return text;
}
export function parseCustomer(value: unknown): CustomerDraft {
  const v = asRecord(value);
  if (v.segment !== "domestic" && v.segment !== "international") throw Error("Choose a customer group.");
  if (!Array.isArray(v.purchases) || v.purchases.length > crmLimits.purchases) throw Error("Check the purchase history.");
  const purchases = v.purchases.map(row => {
    const p = asRecord(row);
    return { description: field(p.description, "Purchase", crmLimits.purchase), size: field(p.size, "Clothing size", crmLimits.size) };
  }).filter(p => p.description || p.size);
  return {
    full_name: field(v.full_name, "Customer name", crmLimits.name, true), segment: v.segment,
    phone: field(v.phone, "Phone number", crmLimits.phone), birthday: field(v.birthday, "Birthday", crmLimits.birthday),
    size_notes: field(v.size_notes, "Clothing size", crmLimits.size), age_group: field(v.age_group, "Age group", crmLimits.age),
    profile_notes: field(v.profile_notes, "Customer notes", crmLimits.notes), purchases,
  };
}
export function parseBirthday(value: unknown): BirthdayDraft {
  const v = asRecord(value);
  if (typeof v.month !== "number" || !Number.isInteger(v.month) || v.month < 1 || v.month > 12) throw Error("Choose a valid month.");
  if (v.customer_id !== null && !(typeof v.customer_id === "string" && uuid.test(v.customer_id))) throw Error("Choose a valid customer profile.");
  return {
    full_name: field(v.full_name, "Customer name", crmLimits.name, true), birthday: field(v.birthday, "Birthday", crmLimits.birthday, true),
    month: v.month, notes: field(v.notes, "Notes", crmLimits.notes), customer_id: v.customer_id,
  };
}
export function parseCrmWrite(value: unknown, editing: boolean): {
  kind: "customer" | "birthday";
  data: CustomerDraft | BirthdayDraft;
  revision: { id: string; version: number } | null;
} {
  const v = asRecord(value);
  if (v.kind !== "customer" && v.kind !== "birthday") throw Error("Invalid request data.");
  const data = v.kind === "customer" ? parseCustomer(v.data) : parseBirthday(v.data);
  if (!editing) return { kind: v.kind, data, revision: null };
  if (typeof v.id !== "string" || !uuid.test(v.id) || typeof v.version !== "number" || !Number.isSafeInteger(v.version) || v.version < 1)
    throw Error("Reload the latest customer data before saving.");
  return { kind: v.kind, data, revision: { id: v.id, version: v.version } };
}

export function crmSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").trim();
}
