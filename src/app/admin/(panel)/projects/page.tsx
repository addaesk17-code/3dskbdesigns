import Link from "next/link";
import { admin } from "@/lib/data";
import { imageUrl, videoThumbUrl } from "@/lib/media";

export default async function ProjectsPage() {
  const projects = await admin.projects();
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Projects</h1>
        <Link href="/admin/projects/new" className="btn-primary">+ Add a project</Link>
      </div>
      {projects.length === 0 ? (
        <p className="mt-8 rounded-[20px] border-2 border-dashed border-night/25 bg-white p-10 text-center text-sm text-muted">
          No projects yet. Add your first piece of work.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/projects/${p.id}`} className="panel block overflow-hidden transition hover:-translate-y-1 hover:shadow-[9px_9px_0_var(--color-brand)]">
                <div className="aspect-[4/3] bg-soft">
                  {p.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.cover.kind === "video" ? videoThumbUrl(p.cover.url, 480) : imageUrl(p.cover.url, 480)}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-wide text-brand">{p.categoryName ?? "No category"}</span>
                    {!p.published && <span className="rounded bg-soft px-1.5 py-0.5 text-muted">Draft</span>}
                    {p.featured && <span className="rounded bg-ink px-1.5 py-0.5 text-white">Featured</span>}
                  </div>
                  <p className="mt-1 font-semibold">{p.title}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
