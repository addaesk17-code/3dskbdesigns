import type { SiteContent } from "@/lib/content";
import { socialLinks } from "@/lib/links";

export function SiteFooter({ name, tagline, contact }: { name: string; tagline: string; contact: SiteContent["contact"] }) {
  const links = socialLinks(contact);
  return (
    <footer className="grain overflow-hidden border-t border-white/10 bg-night pt-16 text-white">
      <div className="mx-auto flex w-[min(1200px,92%)] flex-wrap items-end justify-between gap-8">
        <div>
          <p className="font-serif text-3xl italic text-white/80 md:text-4xl">{tagline}</p>
          {links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="transition hover:text-brand">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <a href="#top" className="group flex items-center gap-3 text-sm text-white/60 transition hover:text-white">
          Back to top
          <span className="grid size-10 place-items-center rounded-full border border-white/20 transition group-hover:-translate-y-1 group-hover:border-brand group-hover:bg-brand group-hover:text-night">↑</span>
        </a>
      </div>
      <p
        aria-hidden
        className="text-outline mt-10 text-center font-display text-[14.5vw] [--stroke-w:2px] md:[--stroke-w:3px] xl:text-[200px] font-black uppercase leading-[0.8] whitespace-nowrap text-white/25 transition-colors duration-700 hover:text-brand"
      >
        {name}
      </p>
      <div className="mx-auto mt-6 flex w-[min(1200px,92%)] flex-wrap justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/45">
        <p>© {name}. All rights reserved.</p>
        <p>Designed with care.</p>
      </div>
    </footer>
  );
}
