import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProject, getPublishedProjects } from "@/lib/data";
import { imageUrl, videoThumbUrl } from "@/lib/media";
import { Reveal } from "@/components/reveal";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  // Next needs at least one entry at build time; unknown slugs still render on demand.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await getPublishedProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary || undefined,
    openGraph: project.cover?.kind === "image" ? { images: [imageUrl(project.cover.url, 1200)] } : undefined,
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getPublishedProject(slug), getPublishedProjects()]);
  if (!project) notFound();
  const i = all.findIndex((p) => p.id === project.id);
  const next = all.length > 1 ? all[(i + 1) % all.length] : null;

  return (
    <main>
        <section className="grain relative overflow-hidden pt-36 pb-16 md:pt-44">
          <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[420px] rounded-full bg-brand/25 blur-[120px]" />
          <div className="relative mx-auto w-[min(1100px,92%)]">
            <Link href="/#work" className="group inline-flex items-center gap-2 font-mono text-xs tracking-widest text-white/60 uppercase hover:text-brand">
              <span className="transition group-hover:-translate-x-1">←</span> All work
            </Link>
            <p className="mt-10 font-mono text-xs tracking-[0.3em] text-brand uppercase">{project.categoryName}</p>
            <h1 className="mt-4 font-display text-[clamp(44px,8vw,120px)] leading-[0.9] font-extrabold tracking-[-0.04em]">
              <span className="block overflow-hidden pb-[0.06em]"><span className="animate-rise block [animation-delay:0.15s]">{project.title}</span></span>
            </h1>
            {project.summary && <p className="animate-fade-up mt-6 max-w-2xl text-lg text-white/65 [animation-delay:0.35s]">{project.summary}</p>}
            <dl className="animate-fade-up mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 text-sm sm:grid-cols-3 [animation-delay:0.45s]">
              {project.client && (<div><dt className="font-mono text-[10px] tracking-widest text-white/45 uppercase">Client</dt><dd className="mt-1 font-display text-lg font-semibold">{project.client}</dd></div>)}
              {project.year && (<div><dt className="font-mono text-[10px] tracking-widest text-white/45 uppercase">Year</dt><dd className="mt-1 font-display text-lg font-semibold">{project.year}</dd></div>)}
              {project.categoryName && (<div><dt className="font-mono text-[10px] tracking-widest text-white/45 uppercase">Service</dt><dd className="mt-1 font-display text-lg font-semibold">{project.categoryName}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="py-12 md:py-20">
          <div className="mx-auto w-[min(1100px,92%)] space-y-6">
            {project.description && (
              <Reveal>
                <p className="mx-auto mb-10 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/70">{project.description}</p>
              </Reveal>
            )}
            {project.media.map((m) => (
              <Reveal key={m.fileId}>
                {m.kind === "video" ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={videoThumbUrl(m.url, 1600)}
                    className="w-full rounded-3xl bg-white/5"
                    aria-label={m.alt || project.title}
                  >
                    <source src={m.url} />
                  </video>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl(m.url, 1600)}
                    srcSet={`${imageUrl(m.url, 800)} 800w, ${imageUrl(m.url, 1200)} 1200w, ${imageUrl(m.url, 1600)} 1600w, ${imageUrl(m.url, 2200)} 2200w`}
                    sizes="(min-width:1100px) 1100px, 92vw"
                    width={m.width ?? undefined}
                    height={m.height ?? undefined}
                    alt={m.alt || project.title}
                    loading="lazy"
                    className="h-auto w-full rounded-3xl bg-white/5"
                  />
                )}
              </Reveal>
            ))}
          </div>
        </section>

        {next && (
          <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden rounded-t-[2.5rem] bg-cream py-20 text-center text-night md:rounded-t-[4rem] md:py-28">
            <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-brand transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
            <p className="relative font-mono text-xs tracking-[0.3em] text-night/60 uppercase">Next project</p>
            <p className="relative mt-4 font-display text-[clamp(36px,7vw,96px)] leading-none font-extrabold tracking-[-0.04em]">
              {next.title} <span className="inline-block transition duration-500 group-hover:translate-x-3">→</span>
            </p>
          </Link>
        )}
    </main>
  );
}
