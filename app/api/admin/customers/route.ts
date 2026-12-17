import { AdminError, adminError, adminJson, authorizedStaff } from "../../../../lib/admin-server";
import { birthdayColumns, customerColumns, parseCrmWrite } from "../../../../lib/admin-customers";

const headers = { "Cache-Control": "private, no-store" };
const records = {
  customer: { table: "wons_crm_customers", columns: customerColumns },
  birthday: { table: "wons_crm_birthdays", columns: birthdayColumns },
} as const;

export async function GET(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    async function read(kind: keyof typeof records) {
      const { table, columns } = records[kind];
      const all: unknown[] = [];
      const size = 250;
      for (let offset = 0; ; offset += size) {
        const { data, error } = await db.from(table).select(columns)
          .order("created_at", { ascending: false }).order("id").range(offset, offset + size - 1);
        if (error) throw new AdminError("Customer records could not be loaded.", 503);
        all.push(...data);
        if (data.length < size) return all;
      }
    }
    const [customers, birthdays] = await Promise.all([read("customer"), read("birthday")]);
    return Response.json({ customers, birthdays }, { headers });
  } catch (error) {
    return adminError(error);
  }
}

async function write(request: Request, editing: boolean) {
  try {
    const { db } = await authorizedStaff(request, true);
    const { kind, data, revision } = parseCrmWrite(await adminJson(request), editing);
    const { table, columns } = records[kind];
    const base = db.from(table);
    const payload: Record<string, unknown> = data;
    const query = revision ? base.update(payload).eq("id", revision.id).eq("version", revision.version) : base.insert(payload);
    const result = await query.select(columns).maybeSingle();
    if (result.error?.code === "42501") throw new AdminError("You do not have permission for this action.", 403);
    if (result.error?.code === "23503") throw new AdminError("Choose a valid customer profile.", 400);
    if (result.error) throw new AdminError("This record could not be saved. Please try again.", 503);
    if (!result.data) throw new AdminError("This record changed in another session. Reload before saving again.", 409);
    return Response.json({ record: result.data }, { status: editing ? 200 : 201, headers });
  } catch (error) {
    return adminError(error);
  }
}

export const POST = (request: Request) => write(request, false);
export const PATCH = (request: Request) => write(request, true);
