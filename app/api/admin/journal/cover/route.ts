import { AdminError, adminError, authorizedStaff } from "../../../../../lib/admin-server";
import { imageFileType } from "../../../../../lib/admin-validation";
import { JOURNAL_COVER_BUCKET } from "../../../../../lib/journal";
import { OPTIMIZED_PHOTO_BYTES } from "../../../../../lib/product-photo-upload";

export async function POST(request: Request) {
  try {
    const { db } = await authorizedStaff(request, true);
    if (Number(request.headers.get("Content-Length")) > OPTIMIZED_PHOTO_BYTES + 100_000)
      throw new AdminError("Optimized images must be smaller than 3 MB.", 413);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size < 12) throw new AdminError("Select a valid image file.");
    if (file.size > OPTIMIZED_PHOTO_BYTES) throw new AdminError("Optimized images must be smaller than 3 MB.", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const format = imageFileType(bytes);
    if (!format) throw new AdminError("Unsupported image file. SVG and document files are not accepted.");
    const cover = `${crypto.randomUUID()}.${format.ext}`;
    const bucket = db.storage.from(JOURNAL_COVER_BUCKET);
    const { error } = await bucket.upload(cover, bytes, { contentType: format.mime, upsert: false });
    if (error) throw new AdminError("The cover photo could not be uploaded. Try again.", 503);
    const { data } = await bucket.createSignedUrl(cover, 900);
    return Response.json({ cover, preview: data?.signedUrl ?? null }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) { return adminError(error); }
}
