import "server-only";

/** Delete files from ImageKit so removed work doesn't keep using the 3 GB free storage. */
export async function deleteImageKitFiles(fileIds: string[]): Promise<void> {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key || fileIds.length === 0) return;
  const res = await fetch("https://api.imagekit.io/v1/files/batch/deleteByFileIds", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(key + ":").toString("base64"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fileIds }),
  });
  // A failed cleanup must not block the admin's edit; leftovers can be removed in ImageKit's media library.
  if (!res.ok) console.warn("ImageKit delete failed", res.status, await res.text().catch(() => ""));
}

const FILE_ID = /^[A-Za-z0-9_-]{6,100}$/;

/**
 * Confirm a file id really belongs to our ImageKit account and matches the URL
 * the browser sent, so a saved record can never point a later delete at the
 * wrong file. Returns false for unknown or mismatched files.
 */
export async function verifyImageKitFile(fileId: string, url: string): Promise<boolean> {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key || !FILE_ID.test(fileId)) return false;
  const res = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}/details`, {
    headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64") },
    cache: "no-store",
  });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error(`ImageKit check failed (${res.status})`);
  const details = (await res.json()) as { url?: string };
  const clean = (u: string) => u.split("?")[0];
  return typeof details.url === "string" && clean(details.url) === clean(url);
}

/**
 * Upload a file from the server with the private key. The folder is always chosen
 * here, never by the browser, and names are unique so nothing can be overwritten.
 * (Customers never get an upload signature: with one they could choose their own
 * folder and overwrite the portfolio's files.)
 */
export async function uploadImageKitFile(file: Blob, fileName: string, folder: string): Promise<{ fileId: string; url: string }> {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key) throw new Error("IMAGEKIT_PRIVATE_KEY is not set");
  const form = new FormData();
  form.set("file", file, fileName);
  form.set("fileName", fileName);
  form.set("folder", folder);
  form.set("useUniqueFileName", "true");
  form.set("overwriteFile", "false");
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64") },
    body: form,
  });
  if (!res.ok) throw new Error(`ImageKit upload failed (${res.status})`);
  const out = (await res.json()) as { fileId?: string; url?: string };
  if (!out.fileId || !out.url) throw new Error("ImageKit upload returned no file");
  return { fileId: out.fileId, url: out.url };
}
