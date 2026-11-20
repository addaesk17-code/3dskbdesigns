import Link from "next/link";
import { admin } from "@/lib/data";

export default async function Dashboard() {
  const [projects, unread] = await Promise.all([admin.projects(), admin.unreadCount()]);
  const published = projects.filter((p) => p.published).length;
  const cards = [
    { label: "Projects live", value: published, href: "/admin/projects", tone: "bg-brand" },
    { label: "Drafts", value: projects.length - published, href: "/admin/projects", tone: "bg-white" },
    { label: "Unread messages", value: unread, href: "/admin/messages", tone: "bg-accent text-on-accent" },
  ];
  return (
    <div className="max-w-5xl">
      <p className="font-mono text-xs tracking-[0.3em] text-night/50 uppercase">Dashboard</p>
      <h1 className="mt-3 font-display text-6xl leading-[0.85] font-black uppercase md:text-8xl">
        Welcome <span className="font-serif font-normal normal-case italic text-brand-ink">back.</span>
      </h1>
      <p className="mt-4 max-w-xl font-serif text-2xl leading-tight text-night/60 italic">
        Add new work, edit the site text and read project requests.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={`group rounded-[20px] border-2 border-night p-6 shadow-[6px_6px_0_var(--color-night)] transition duration-300 hover:-translate-y-1 hover:-rotate-1 hover:shadow-[10px_10px_0_var(--color-night)] ${c.tone}`}
          >
            <p className="font-display text-7xl leading-none font-black">{c.value}</p>
            <p className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-widest uppercase">
              {c.label}
              <span aria-hidden className="transition group-hover:translate-x-1">→</span>
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/admin/projects/new" className="btn-primary px-6 py-3">+ Add a project</Link>
        <Link href="/admin/content" className="btn-ghost px-6 py-3">Edit site text</Link>
      </div>
    </div>
  );
}
