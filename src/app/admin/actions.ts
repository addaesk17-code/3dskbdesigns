"use server";

import { isEmail, isPhone, isWebUrl } from "@/lib/links";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { getAuth } from "@/lib/auth/server";
import { clearSignedInHint, setSignedInHint } from "@/lib/auth/hint";
import { sql } from "@/lib/db";
import { TAG_PROJECTS, TAG_SITE } from "@/lib/data";
import { withDefaults, type Media, type SiteContent } from "@/lib/content";
import { isOurMediaUrl } from "@/lib/media";
import { deleteImageKitFiles, verifyImageKitFile } from "@/lib/imagekit-admin";
import { attempt, clearEvents, clientIp, forget, hashKey } from "@/lib/rate-limit";
import { adminChats, isThreadId, MAX_MESSAGE, type ChatMessage } from "@/lib/chat";

export type FormState = { error?: string; ok?: string } | null;

// ---------- helpers ----------

function str(form: FormData, key: string, max: number): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Keep only plain strings / arrays of strings / known shapes, capped in length. */
function cleanContent(input: unknown): SiteContent {
  const base = withDefaults(null);
  if (!input || typeof input !== "object") return base;
  const src = input as Record<string, Record<string, unknown>>;
  const s = (v: unknown, max = 600) => (typeof v === "string" ? v.slice(0, max) : "");
  const list = (v: unknown, max = 600, cap = 20) =>
    Array.isArray(v) ? v.map((x) => s(x, max)).filter(Boolean).slice(0, cap) : [];

  for (const section of Object.keys(base) as (keyof SiteContent)[]) {
    const from = src[section];
    if (!from || typeof from !== "object") continue;
    const to = base[section] as Record<string, unknown>;
    for (const key of Object.keys(to)) {
      const cur = to[key];
      const val = from[key];
      if (typeof cur === "string") to[key] = s(val, key === "intro" || key === "text" ? 1200 : 300);
      else if (Array.isArray(cur) && key === "items")
        to[key] = Array.isArray(val)
          ? val.slice(0, 20).map((it: Record<string, unknown>) => ({
              tag: s(it?.tag, 60),
              title: s(it?.title, 120),
              description: s(it?.description, 400),
            })).filter((it) => it.title)
          : cur;
      else if (Array.isArray(cur) && key === "steps")
        to[key] = Array.isArray(val)
          ? val.slice(0, 12).map((it: Record<string, unknown>) => ({
              title: s(it?.title, 80),
              description: s(it?.description, 300),
            })).filter((it) => it.title)
          : cur;
      else if (Array.isArray(cur)) to[key] = list(val, key === "paragraphs" ? 1500 : 120);
    }
  }
  // Links are rendered as hrefs on the public site: drop anything that isn't a plain
  // email, phone number or web link (no extra mailto: fields, no other schemes).
  const c = base.contact;
  c.email = c.email.trim();
  c.phone = c.phone.trim();
  if (c.email && !isEmail(c.email)) c.email = "";
  if (c.phone && !isPhone(c.phone)) c.phone = "";
  for (const k of ["instagram", "behance"] as const) {
    if (c[k] && !isWebUrl(c[k])) c[k] = "";
  }
  base.contact.whatsapp = base.contact.whatsapp.replace(/[^\d+]/g, "");
  return base;
}

function parseMedia(raw: string): Media[] {
  let arr: unknown;
  try {
    arr = JSON.parse(raw || "[]");
  } catch {
    throw new Error("Media list is invalid");
  }
  if (!Array.isArray(arr)) throw new Error("Media list is invalid");
  return arr.slice(0, 40).map((m: Record<string, unknown>) => {
    const url = typeof m.url === "string" ? m.url : "";
    const fileId = typeof m.fileId === "string" ? m.fileId.slice(0, 100) : "";
    if (!isOurMediaUrl(url) || !fileId) throw new Error("Only files uploaded here can be used");
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);
    return {
      kind: m.kind === "video" ? "video" : "image",
      url: url.slice(0, 500),
      fileId,
      width: num(m.width),
      height: num(m.height),
      alt: typeof m.alt === "string" ? m.alt.slice(0, 200) : "",
    };
  });
}

/** Delete ImageKit files, skipping any that another project still uses. */
async function deleteUnusedFiles(fileIds: string[]): Promise<void> {
  if (fileIds.length === 0) return;
  const used = (await sql()`
    select distinct file_id from project_media where file_id = any(${fileIds})`) as { file_id: string }[];
  const inUse = new Set(used.map((u) => u.file_id));
  await deleteImageKitFiles(fileIds.filter((f) => !inUse.has(f)));
}

// ---------- auth ----------

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email", 200);
  const password = typeof form.get("password") === "string" ? (form.get("password") as string) : "";
  if (!email || !password) return { error: "Enter your email and password." };

  // Slow down password guessing: 5 failures per IP or per email, then 15 minutes off.
  const ipKey = hashKey(await clientIp());
  const emailKey = hashKey(email);
  const tried = await attempt("login", [ipKey, emailKey], 5, 15);
  if (tried.over) return { error: "Too many attempts. Try again in 15 minutes." };

  const { error } = await getAuth().signIn.email({ email, password });
  if (error) {
    if ((error.status ?? 0) >= 500) {
      await forget(tried.ids); // an outage isn't a wrong guess
      return { error: "We couldn't reach the sign-in service. Please try again in a moment." };
    }
    return { error: "Email or password is wrong." };
  }
  // A success drops only its own attempt from the IP's count: customers can sign in here
  // too, and clearing the IP's would let any account holder reset the limit between guesses.
  // Best-effort: a cleanup hiccup must not report a sign-in that worked as a failure.
  await Promise.all([forget(tried.ids).catch(() => {}), clearEvents("login", emailKey).catch(() => {}), setSignedInHint()]);
  redirect("/admin");
}

export async function signOutAction() {
  await Promise.all([getAuth().signOut(), clearSignedInHint()]);
  redirect("/admin/sign-in");
}

// ---------- site content ----------

export async function saveContentAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  let parsed: unknown;
  try {
    parsed = JSON.parse(str(form, "data", 100_000));
  } catch {
    return { error: "Could not read the form. Reload and try again." };
  }
  const content = cleanContent(parsed);
  await sql()`
    insert into site_content (id, data, updated_at) values (1, ${JSON.stringify(content)}::jsonb, now())
    on conflict (id) do update set data = excluded.data, updated_at = now()`;
  updateTag(TAG_SITE);
  return { ok: "Saved. The live site is updated." };
}

// ---------- projects ----------

export async function saveProjectAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const db = sql();
  const id = Number(form.get("id")) || null;
  const title = str(form, "title", 120);
  if (!title) return { error: "Give the project a title." };
  const slug = slugify(str(form, "slug", 80) || title);
  if (!slug) return { error: "The title needs at least one letter or number." };
  const categoryId = Number(form.get("categoryId")) || null;
  const fields = {
    summary: str(form, "summary", 300),
    description: str(form, "description", 5000),
    client: str(form, "client", 120),
    year: str(form, "year", 10),
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
    sort: Math.max(-9999, Math.min(9999, Number(form.get("sort")) || 0)),
  };

  let media: Media[];
  try {
    media = parseMedia(str(form, "media", 50_000));
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (media.length === 0) return { error: "Add at least one image or video." };
  if (new Set(media.map((m) => m.fileId)).size !== media.length) {
    return { error: "The same file is in the list twice." };
  }

  // Files already saved on this project were checked before; check only new ones.
  const existing = id
    ? new Set(((await db`select file_id from project_media where project_id = ${id}`) as { file_id: string }[]).map((r) => r.file_id))
    : new Set<string>();
  try {
    const fresh = media.filter((m) => !existing.has(m.fileId));
    const checks = await Promise.all(fresh.map((m) => verifyImageKitFile(m.fileId, m.url)));
    if (checks.includes(false)) return { error: "One of the files couldn't be found on ImageKit. Upload it again." };
  } catch {
    return { error: "Couldn't reach ImageKit to check the files. Try again in a moment." };
  }

  const clash = (await db`select id from projects where slug = ${slug} and id <> ${id ?? 0}`) as { id: number }[];
  if (clash.length) return { error: "Another project already uses that web address (slug)." };

  let projectId = id;
  let removedFileIds: string[] = [];
  if (id) {
    const keep = new Set(media.map((m) => m.fileId));
    removedFileIds = [...existing].filter((f) => !keep.has(f));
    const updated = (await db`
      update projects set slug = ${slug}, title = ${title}, category_id = ${categoryId},
        summary = ${fields.summary}, description = ${fields.description}, client = ${fields.client},
        year = ${fields.year}, featured = ${fields.featured}, published = ${fields.published},
        sort = ${fields.sort}, updated_at = now()
      where id = ${id} returning id`) as { id: number }[];
    if (!updated.length) return { error: "That project no longer exists." };
  } else {
    const rows = (await db`
      insert into projects (slug, title, category_id, summary, description, client, year, featured, published, sort)
      values (${slug}, ${title}, ${categoryId}, ${fields.summary}, ${fields.description}, ${fields.client},
        ${fields.year}, ${fields.featured}, ${fields.published}, ${fields.sort})
      returning id`) as { id: number }[];
    projectId = rows[0].id;
  }

  await db.transaction((tx) => [
    tx`delete from project_media where project_id = ${projectId}`,
    ...media.map(
      (m, i) => tx`
        insert into project_media (project_id, kind, url, file_id, width, height, alt, sort)
        values (${projectId}, ${m.kind}, ${m.url}, ${m.fileId}, ${m.width}, ${m.height}, ${m.alt}, ${i})`,
    ),
  ]);

  await deleteUnusedFiles(removedFileIds);
  updateTag(TAG_PROJECTS);
  if (!id) redirect(`/admin/projects/${projectId}?saved=1`);
  return { ok: "Saved. The live site is updated." };
}

export async function deleteProjectAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;
  const files = (await sql()`select file_id from project_media where project_id = ${id}`) as { file_id: string }[];
  await sql()`delete from projects where id = ${id}`;
  await deleteUnusedFiles(files.map((f) => f.file_id));
  updateTag(TAG_PROJECTS);
  redirect("/admin/projects");
}

// ---------- categories ----------

export async function addCategoryAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(form, "name", 40);
  const slug = slugify(name);
  if (!slug) return { error: "Type a category name." };
  const rows = (await sql()`
    insert into categories (slug, name, sort)
    values (${slug}, ${name}, coalesce((select max(sort) + 1 from categories), 0))
    on conflict (slug) do nothing returning id`) as { id: number }[];
  if (!rows.length) return { error: "That category already exists." };
  updateTag(TAG_PROJECTS);
  return { ok: `Added “${name}”.` };
}

export async function deleteCategoryAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;
  await sql()`delete from categories where id = ${id}`;
  updateTag(TAG_PROJECTS);
  refresh();
}

// ---------- messages ----------

export async function setMessageReadAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const read = form.get("read") === "true";
  if (id) await sql()`update messages set read = ${read} where id = ${id}`;
  refresh();
}

export async function deleteMessageAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (id) await sql()`delete from messages where id = ${id}`;
  refresh();
}

// ---------- customer chats ----------

export async function replyToChatAction(id: number, text: string): Promise<{ message?: ChatMessage; error?: string }> {
  await requireAdmin();
  const body = typeof text === "string" ? text.trim() : "";
  if (!body) return { error: "Write a reply first." };
  if (body.length > MAX_MESSAGE) return { error: `Keep replies under ${MAX_MESSAGE} characters.` };
  if (!isThreadId(id)) return { error: "That chat no longer exists." };
  const message = await adminChats.reply(id, body);
  return message ? { message } : { error: "That chat no longer exists." };
}
