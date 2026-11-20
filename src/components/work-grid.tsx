"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Category, Project } from "@/lib/content";
import { imageUrl, videoThumbUrl } from "@/lib/media";

export function WorkGrid({ projects, categories }: { projects: Project[]; categories: Category[] }) {
  const [filter, setFilter] = useState("all");
  const reduce = useReducedMotion();
  const used = categories.filter((c) => projects.some((p) => p.categorySlug === c.slug));
  const shown = filter === "all" ? projects : projects.filter((p) => p.categorySlug === filter);

  if (projects.length === 0) return <ComingSoon names={categories.slice(0, 3).map((c) => c.name)} />;

  return (
    <div>
      {used.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter work">
          {[{ slug: "all", name: "All work" }, ...used].map((c) => (
            <button
              key={c.slug}
              onClick={() => setFilter(c.slug)}
              aria-pressed={filter === c.slug}
              className="relative rounded-full border-[1.5px] border-white/70 px-5 py-2.5 text-sm font-medium transition hover:border-accent"
            >
              {filter === c.slug && (
                <motion.span layoutId="work-filter" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
              )}
              <span className={`relative ${filter === c.slug ? "text-night" : ""}`}>{c.name}</span>
            </button>
          ))}
        </div>
      )}
      <motion.ul layout={!reduce} className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              key={p.id}
              layout={!reduce}
              className={p.featured ? "lg:col-span-2" : undefined}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link href={`/work/${p.slug}`} className="group block overflow-hidden rounded-[22px] border-2 border-white/15 bg-white/[0.03] transition duration-300 hover:border-brand hover:shadow-[9px_9px_0_var(--color-brand)]">
                <div className={`relative overflow-hidden bg-white/5 ${p.featured ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]" : "aspect-[4/5]"}`}>
                  {p.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.cover.kind === "video" ? videoThumbUrl(p.cover.url, 900) : imageUrl(p.cover.url, 900)}
                      srcSet={
                        p.cover.kind === "image"
                          ? `${imageUrl(p.cover.url, 480)} 480w, ${imageUrl(p.cover.url, 900)} 900w, ${imageUrl(p.cover.url, 1400)} 1400w`
                          : undefined
                      }
                      sizes={p.featured ? "(min-width:1024px) 66vw, (min-width:640px) 50vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"}
                      alt={p.cover.alt || p.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] group-hover:rotate-[1.2deg]"
                    />
                  )}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                  <span
                    aria-hidden
                    className="absolute top-1/2 left-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 scale-0 place-items-center rounded-full bg-accent font-mono text-xs font-medium tracking-widest text-on-accent uppercase transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100"
                  >
                    View ↗
                  </span>
                  {p.cover?.kind === "video" && (
                    <span className="absolute top-4 left-4 rounded-full bg-night/70 px-3 py-1 font-mono text-[10px] tracking-widest uppercase backdrop-blur">▶ Video</span>
                  )}
                </div>
                <div className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <h3 className="font-serif text-[28px] leading-none md:text-[32px]">{p.title}</h3>
                    {p.summary && <p className="mt-2 text-sm text-white/55">{p.summary}</p>}
                  </div>
                  {p.categoryName && (
                    <span className="shrink-0 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] tracking-widest text-white/60 uppercase">
                      {p.categoryName}
                    </span>
                  )}
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}

/** Shown until the first project is published: shimmering frames instead of an empty box. */
function ComingSoon({ names }: { names: string[] }) {
  return (
    <div className="relative">
      <ul aria-hidden className="grid gap-6 sm:grid-cols-3">
        {names.map((n, i) => (
          <li
            key={n}
            className={`animate-shimmer relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(110deg,rgba(255,255,255,0.03)_30%,rgba(255,121,0,0.14)_50%,rgba(255,255,255,0.03)_70%)] ${i === 1 ? "sm:translate-y-10" : ""} ${i > 0 ? "hidden sm:block" : ""}`}
            style={{ animationDelay: `${i * 0.3}s` }}
          >
            <span className="absolute bottom-5 left-5 font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">{n}</span>
          </li>
        ))}
      </ul>
      <div className="absolute inset-0 grid place-items-center">
        <p className="rounded-full border-2 border-white/80 bg-night/85 px-7 py-4 text-center font-serif text-2xl italic shadow-[6px_6px_0_var(--color-brand)] backdrop-blur-md">
          New work is on the way <span className="text-brand">✦</span>
        </p>
      </div>
    </div>
  );
}
