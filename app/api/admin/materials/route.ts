import { revalidatePath } from "next/cache";
import { authorizedStaff, adminError, AdminError, adminJson, databaseError } from "../../../../lib/admin-server";
import { imageFileType } from "../../../../lib/admin-validation";
import { STOREFRONT_IMAGE_BUCKET } from "../../../../lib/storefront-images";
import { defaultPalette, parsePalette } from "../../../../lib/materials";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    const { data, error } = await db.from("materials_palette").select("content,revision").eq("id", "homepage").single();
    if (error) throw databaseError(error);
    return Response.json({ palette: parsePalette(data.content ?? defaultPalette), revision: data.revision }, { headers });
  } catch (error) {
    return adminError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    if (Number(request.headers.get("Content-Length") ?? 0) > 3300000)
      throw new AdminError("Optimized images must be smaller than 3 MB.", 413);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size < 12 || file.size > 3000000)
      throw new AdminError("Choose a JPG, PNG, WebP or AVIF image smaller than 3 MB after optimization.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const format = imageFileType(bytes);
    if (!format) throw new AdminError("Unsupported image file.");
    const storage_path = `materials/${crypto.randomUUID()}.${format.ext}`;
    const { error: uploadError } = await db.storage.from(STOREFRONT_IMAGE_BUCKET)
      .upload(storage_path, bytes, { contentType: format.mime, upsert: false });
    if (uploadError) throw databaseError(uploadError);
    return Response.json({ src: storage_path }, { headers });
  } catch (error) {
    return adminError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    const body = await adminJson(request);
    const revision = body?.revision;
    if (!Number.isSafeInteger(revision) || revision < 0) throw new AdminError("Invalid request data.");
    let content;
    try {
      content = parsePalette(body.palette);
    } catch {
      throw new AdminError("Check the palette fields and use unique shade names.");
    }
    const { data, error } = await db.from("materials_palette").update({ content, revision: revision + 1 })
      .eq("id", "homepage").eq("revision", revision).select("revision").maybeSingle();
    if (error) throw databaseError(error);
    if (!data) throw new AdminError("The palette changed. Reload before saving again.", 409);
    revalidatePath("/");
    return Response.json({ palette: content, revision: data.revision }, { headers });
  } catch (error) {
    return adminError(error);
  }
}
