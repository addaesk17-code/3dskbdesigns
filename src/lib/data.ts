import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasDb, sql } from "./db";
import { requireAdmin } from "./auth/admin";
import {
  DEFAULT_CATEGORIES,
  withDefaults,
  type Category,
  type Media,
  type Message,
  type Project,
  type SiteContent,
} from "./content";

// Cache tags. Admin actions call updateTag() with these after every change,
// so public pages stay static (served from the CDN) until something is edited.
export const TAG_SITE = "site";
export const TAG_PROJECTS = "projects";

type Row = Record<string, unknown>;

function toMedia(r: Row): Media {
  return {
    id: r.id as number,
    kind: r.kind as Media["kind"],
    url: r.url as string,
    fileId: r.file_id as string,
    width: (r.width as number | null) ?? null,
    height: (r.height as number | null) ?? null,
    alt: (r.alt as string) ?? "",
  };
}

function toProject(r: Row, media: Media[]): Project {
  return {
    id: r.id as number,
    slug: r.slug as string,
    title: r.title as string,
    categoryId: (r.category_id as number | null) ?? null,
    categoryName: (r.category_name as string | null) ?? null,
    categorySlug: (r.category_slug as string | null) ?? null,
    summary: r.summary as string,
    description: r.description as string,
    client: r.client as string,
    year: r.year as string,
    featured: r.featured as boolean,
    published: r.published as boolean,
    sort: r.sort as number,
    cover: media[0] ?? null,
    media,
  };
}

async function loadProjects(onlyPublished: boolean, slug?: string): Promise<Project[]> {
  const db = sql();
  const rows = (await db`
    select p.*, c.name as category_name, c.slug as category_slug
    from projects p left join categories c on c.id = p.category_id
    where (${!onlyPublished} or p.published)
      and (${slug ?? null}::text is null or p.slug = ${slug ?? null})
    order by p.featured desc, p.sort asc, p.created_at desc`) as Row[];
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id as number);
  const media = (await db`
    select * from project_media where project_id = any(${ids}) order by sort asc, id asc`) as Row[];
  const byProject = new Map<number, Media[]>();
  for (const m of media) {
    const list = byProject.get(m.project_id as number) ?? [];
    list.push(toMedia(m));
    byProject.set(m.project_id as number, list);
  }
  return rows.map((r) => toProject(r, byProject.get(r.id as number) ?? []));
}

async function loadContent(): Promise<SiteContent> {
  const rows = (await sql()`select data from site_content where id = 1`) as Row[];
  return withDefaults(rows[0]?.data as Partial<SiteContent> | undefined);
}

async function loadCategories(): Promise<Category[]> {
  return (await sql()`select id, slug, name, sort from categories order by sort, name`) as Category[];
}

// ---------- Public, cached ----------

export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("max");
  cacheTag(TAG_SITE);
  if (!hasDb()) return withDefaults(null);
  return loadContent();
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAG_PROJECTS);
  if (!hasDb()) return DEFAULT_CATEGORIES.map((c, i) => ({ id: i + 1, sort: i, ...c }));
  return loadCategories();
}

export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAG_PROJECTS);
  if (!hasDb()) return [];
  return loadProjects(true);
}

/**
 * One project, looked up in the cached list. Not cached by slug itself, so
 * made-up /work/<anything> URLs can't create cache entries or database queries.
 */
export async function getPublishedProject(slug: string): Promise<Project | null> {
  return (await getPublishedProjects()).find((p) => p.slug === slug) ?? null;
}

// ---------- Admin, always fresh ----------
// Every admin read checks the session itself (data access layer), so a page can
// never leak data even if a layout check is skipped.

export const admin = {
  content: async () => (await requireAdmin(), loadContent()),
  categories: async () => (await requireAdmin(), loadCategories()),
  projects: async () => (await requireAdmin(), loadProjects(false)),
  project: async (id: number) => {
    await requireAdmin();
    const rows = (await sql()`select slug from projects where id = ${id}`) as Row[];
    if (!rows[0]) return null;
    return (await loadProjects(false, rows[0].slug as string))[0] ?? null;
  },
  messages: async (): Promise<Message[]> => {
    await requireAdmin();
    const rows = (await sql()`
      select id, name, email, service, body, read, created_at
      from messages order by created_at desc limit 200`) as Row[];
    return rows.map((r) => ({
      id: r.id as number,
      name: r.name as string,
      email: r.email as string,
      service: r.service as string,
      body: r.body as string,
      read: r.read as boolean,
      createdAt: new Date(r.created_at as string).toISOString(),
    }));
  },
  unreadCount: async (): Promise<number> => {
    await requireAdmin();
    const rows = (await sql()`select count(*)::int as n from messages where not read`) as Row[];
    return (rows[0]?.n as number) ?? 0;
  },
};
