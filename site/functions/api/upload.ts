import { github } from "../_lib/github";
import { json, verifyAdmin } from "../_lib/google";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
// The editor shrinks pictures to 1600px JPEG (~300 KB) first. ponytail: 4 MB cap keeps base64 well inside the free plan's CPU limit.
const MAX_BYTES = 4 * 1024 * 1024;

/** A picture for an article: committed to the repo under public/uploads/, live with the next deploy (which this commit starts). */
export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    await verifyAdmin(request);
  } catch {
    return json({ error: "Forbidden" }, 403);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !TYPES[file.type]) return json({ error: "Please choose a JPEG, PNG, WebP or GIF picture." }, 400);
  if (file.size > MAX_BYTES) return json({ error: "This picture is too large (4 MB at most)." }, 413);

  const clean = (s: string) => s.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  const folder = clean(String(form?.get("slug") ?? "")) || "new";
  const name = `${clean(file.name) || "picture"}-${crypto.randomUUID().slice(0, 8)}.${TYPES[file.type]}`;
  const path = `uploads/${new Date().getFullYear()}/${folder}/${name}`;

  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));

  try {
    await github(`/contents/site/public/${path}`, {
      method: "PUT",
      body: { message: `Picture for ${folder} (uploaded in the admin)`, content: btoa(bin), branch: "main" },
    });
  } catch (err) {
    console.error("upload failed:", err);
    return json({ error: "The picture could not be saved." }, 500);
  }
  return json({ url: `https://ramiyarkaranjia.com/${path}` });
};
