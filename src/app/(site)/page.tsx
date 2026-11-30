import { getCategories, getContent, getPublishedProjects } from "@/lib/data";
import { socialLinks } from "@/lib/links";
import { imageUrl, videoThumbUrl } from "@/lib/media";
import { Reveal } from "@/components/reveal";
import { WorkGrid } from "@/components/work-grid";
import { ContactForm } from "@/components/contact-form";
import { CIRCLE, CursorGlow, Drawn, Magnetic, PosterFan, ScrollWords, SQUIGGLE, type FanCard } from "@/components/fx";
import { AccountInvite } from "@/components/account-invite";

const POSTER_TONES = ["bg-brand text-night", "bg-cream text-night", "bg-night text-brand", "bg-accent text-on-accent", "bg-brand-ink text-cream"];

// Built once and served from the CDN; admin edits refresh it (see lib/data.ts tags).
export default async function Home() {
  const [c, categories, projects] = await Promise.all([getContent(), getCategories(), getPublishedProjects()]);
  const tags = c.services.items.map((s) => s.tag);

  // The hero fan shows real work once there is some; until then, typographic posters of the services.
  const covers = projects.filter((p) => p.cover).slice(0, 5);
  const cards: FanCard[] =
    covers.length >= 3
      ? covers.map((p) => ({
          key: `p${p.id}`,
          href: `/work/${p.slug}`,
          label: p.title,
          img: p.cover!.kind === "video" ? videoThumbUrl(p.cover!.url, 500) : imageUrl(p.cover!.url, 500),
        }))
      : c.services.items.slice(0, 5).map((s, i) => ({
          key: `s${i}`,
          href: "#services",
          label: s.title,
          poster: { word: s.tag, tone: POSTER_TONES[i % POSTER_TONES.length], n: String(i + 1).padStart(2, "0") },
        }));

  return (
    <main>
      {/* ---------- Hero ---------- */}
      <section className="grain relative overflow-hidden pt-28 pb-16 md:pt-32 md:pb-24">
        <CursorGlow />
        <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-brand/25 blur-[120px]" />
        <div className="relative mx-auto w-[min(1200px,92%)]">
          <p className="animate-fade-up text-center font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase sm:text-xs [animation-delay:0.6s]">
            <span className="pulse-dot mr-2.5 align-middle" /> {c.hero.kicker} · {c.brand.tagline}
          </p>
          <h1
            aria-label={c.brand.name}
            className="mt-4 text-center font-display text-[clamp(40px,13vw,200px)] leading-[0.84] font-black whitespace-nowrap text-brand uppercase select-none"
          >
            {[...c.brand.name].map((ch, n) =>
              ch === " " ? (
                <span key={n} className="inline-block w-[0.22em]" />
              ) : (
                <span key={n} aria-hidden className="ch" style={{ "--n": n } as React.CSSProperties}>
                  {ch}
                </span>
              ),
            )}
          </h1>

          <div className="relative -mt-[1vw]">
            <PosterFan cards={cards}>
              <svg aria-hidden viewBox="0 0 100 100" className="sticker top-[46%] left-0 w-[clamp(46px,7vw,104px)] fill-accent">
                <path d="M50 4l9 26 27-12-12 27 26 9-26 9 12 27-27-12-9 26-9-26-27 12 12-27-26-9 26-9-12-27 27 12z" />
              </svg>
              <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute -bottom-[10%] left-[10%] z-30 hidden w-[clamp(40px,6vw,86px)] overflow-visible sm:block">
                <path d="M8 70c0-34 40-34 40 0s40 34 40-6c0-30-36-26-30 0s30 24 34 4" fill="none" className="stroke-brand" strokeWidth="9" strokeLinecap="round" />
              </svg>
              <a
                href="#work"
                aria-label="See the work"
                className="absolute right-0 bottom-[-2%] z-30 hidden aspect-square sm:grid w-[clamp(84px,9.5vw,138px)] place-items-center rounded-full bg-accent text-on-accent transition duration-300 hover:scale-110 hover:-rotate-12"
              >
                <svg viewBox="0 0 120 120" aria-hidden className="animate-spin-slow absolute inset-0 size-full">
                  <defs>
                    <path id="badge-c" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
                  </defs>
                  <text className="fill-current font-mono text-[10.4px] font-medium tracking-[0.14em] uppercase">
                    <textPath href="#badge-c" textLength="278">See the work ✺ See the work ✺</textPath>
                  </text>
                </svg>
                <span aria-hidden className="text-[clamp(24px,3vw,38px)] leading-none font-bold">↓</span>
              </a>
            </PosterFan>
          </div>

          <div className="mt-12 grid items-end gap-8 md:grid-cols-[1.5fr_1fr] md:gap-14">
            <div className="animate-fade-up [animation-delay:1.3s]">
              <p className="font-serif text-[clamp(40px,5.6vw,80px)] leading-none">
                {c.hero.lines.map((line, i) => (
                  <span key={i}>
                    {i > 0 && " "}
                    {i === 1 ? (
                      <span className="relative inline-block pb-[0.08em] text-brand italic">
                        {line}
                        <Drawn d={SQUIGGLE} viewBox="0 0 200 14" stroke="var(--color-accent)" width={5} className="absolute -bottom-[0.1em] left-0 h-[0.22em] w-full" />
                      </span>
                    ) : (
                      line
                    )}
                  </span>
                ))}
              </p>
              <p className="mt-5 max-w-[30em] text-lg leading-relaxed text-white/75">{c.hero.intro}</p>
            </div>
            <div className="animate-fade-up flex flex-col items-start gap-4 [animation-delay:1.45s]">
              <div className="flex flex-wrap gap-3">
                <Magnetic>
                  <a href="#work" className="btn-pop inline-flex items-center gap-2 rounded-full border-2 border-brand bg-brand px-6 py-3.5 font-semibold text-night">
                    See the work <span aria-hidden>↓</span>
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href="#contact" className="btn-pop inline-flex rounded-full border-2 border-white/80 px-6 py-3.5 font-semibold hover:border-accent hover:text-accent">
                    Start a project
                  </a>
                </Magnetic>
              </div>
              <p className="hidden font-mono text-xs tracking-wider text-white/45 uppercase md:block">Hover the cards. Click one to dive in.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Crossing marquee bands ---------- */}
      <div aria-hidden className="relative z-10 -my-6 overflow-hidden py-12">
        <Band tags={tags} className="-rotate-2 bg-brand text-night" />
        <Band tags={tags} className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[1.5deg] bg-cream text-night [--marquee-speed:42s]" reverse />
      </div>

      {/* ---------- Work ---------- */}
      <section id="work" className="scroll-mt-24 py-24 md:py-32">
        <div className="mx-auto w-[min(1200px,92%)]">
          <SectionHead n="01" kicker={c.work.kicker} title={c.work.title} intro={c.work.intro} />
          <WorkGrid projects={projects} categories={categories} />
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section id="services" className="relative scroll-mt-24 rounded-t-[2.5rem] bg-cream py-24 text-night md:rounded-t-[4rem] md:py-32">
        <svg aria-hidden viewBox="0 0 100 100" className="sticker -top-10 right-[5%] w-[clamp(64px,9vw,130px)] fill-brand">
          <path d="M50 8a17 17 0 0 1 17 21 17 17 0 0 1 21 21 17 17 0 0 1-21 21 17 17 0 0 1-34 0 17 17 0 0 1-21-21 17 17 0 0 1 21-21A17 17 0 0 1 50 8z" />
        </svg>
        <div className="mx-auto w-[min(1200px,92%)]">
          <SectionHead n="02" kicker={c.services.kicker} title={c.services.title} intro={c.services.intro} light />
          <ul className="border-t-2 border-night">
            {c.services.items.map((s, i) => (
              <li key={i}>
                <Reveal delay={(i % 4) * 0.05}>
                  <div className="group relative isolate grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 overflow-hidden border-b border-night/20 px-2 py-6 md:grid-cols-[70px_1.3fr_1fr_auto] md:px-4">
                    <span aria-hidden className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-night transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
                    <span className="font-mono text-xs text-night/45 transition-colors group-hover:text-brand">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-serif text-[clamp(26px,3.2vw,44px)] leading-tight transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-cream group-hover:italic">
                      {s.title}
                    </h3>
                    <span
                      aria-hidden
                      className="row-span-2 grid size-11 place-items-center rounded-full border-2 border-night transition duration-500 group-hover:-rotate-45 group-hover:border-brand group-hover:bg-brand md:col-start-4 md:row-span-1"
                    >
                      →
                    </span>
                    <p className="col-start-2 text-sm leading-relaxed text-night/65 transition-colors group-hover:text-cream/70 md:col-start-3 md:row-start-1">
                      <span className="mr-2 font-mono text-[10px] tracking-widest text-brand-ink uppercase group-hover:text-brand">{s.tag}</span>
                      {s.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- About (orange block) ---------- */}
      <section id="about" className="relative -mt-10 scroll-mt-24 rounded-t-[2.5rem] bg-brand py-24 text-night md:rounded-t-[4rem] md:py-32">
        <svg aria-hidden viewBox="0 0 100 100" className="sticker -top-9 left-[6%] w-[clamp(56px,7vw,100px)] fill-accent">
          <path d="M50 4l9 26 27-12-12 27 26 9-26 9 12 27-27-12-9 26-9-26-27 12 12-27-26-9 26-9-12-27 27 12z" />
        </svg>
        <div className="mx-auto w-[min(1200px,92%)]">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.3em] text-night/60 uppercase">(03) {c.about.kicker}</p>
          </Reveal>
          <h2 className="sr-only">{c.about.title}</h2>
          <ScrollWords text={c.about.paragraphs[0] ?? c.about.title} className="mt-8 max-w-[17em] font-serif text-[clamp(34px,5.4vw,84px)] leading-[1.02]" />

          <div className="mt-16 grid gap-10 md:grid-cols-[1fr_1fr]">
            <Reveal>
              <p className="font-serif text-[clamp(30px,3.6vw,52px)] leading-tight">
                <span className="relative inline-block italic">
                  {c.about.approachTitle}
                  <Drawn d={CIRCLE} viewBox="0 0 300 60" stroke="var(--color-night)" width={3} className="absolute -top-[18%] -left-[6%] h-[136%] w-[112%]" />
                </span>
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-lg leading-relaxed text-night/80">{c.about.approachText}</p>
              {c.about.paragraphs.slice(1).map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-night/80">{p}</p>
              ))}
            </Reveal>
          </div>

          <Reveal>
            <ul className="mt-16 grid grid-cols-2 border-t-2 border-night md:grid-cols-4">
              {c.about.values.map((v, i) => (
                <li key={v} className="pt-4 pr-4 pb-2">
                  <span className="block font-mono text-[11px] tracking-widest text-night/60 uppercase">Value {String(i + 1).padStart(2, "0")}</span>
                  <b className="mt-1 block font-serif text-[clamp(22px,2.2vw,30px)] font-normal">{v}</b>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ---------- Process ---------- */}
      <section id="process" className="relative -mt-10 scroll-mt-24 rounded-t-[2.5rem] bg-cream py-24 text-night md:rounded-t-[4rem] md:py-32">
        <svg aria-hidden viewBox="0 0 100 100" className="sticker -top-8 right-[8%] w-[clamp(48px,6vw,90px)] fill-brand">
          <path d="M50 4l9 26 27-12-12 27 26 9-26 9 12 27-27-12-9 26-9-26-27 12 12-27-26-9 26-9-12-27 27 12z" />
        </svg>
        <div className="mx-auto w-[min(1200px,92%)]">
          <SectionHead n="04" kicker={c.process.kicker} title={c.process.title} intro={c.process.intro} light />
          <Reveal>
            <ol className="grid overflow-hidden rounded-[22px] border-2 border-night bg-white shadow-[10px_10px_0_var(--color-night)] sm:grid-cols-2 lg:grid-cols-5">
              {c.process.steps.map((s, i) => (
                <li
                  key={i}
                  className={`border-night p-6 transition-colors duration-300 max-lg:not-first:border-t-2 lg:not-first:border-l-2 ${
                    i % 2 ? "hover:bg-night hover:text-cream" : "hover:bg-brand"
                  } group`}
                >
                  <span className="font-mono text-[11px] tracking-widest uppercase opacity-60">Step {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 mb-2 font-serif text-3xl leading-none">{s.title}</h3>
                  <p className="text-[15px] leading-relaxed opacity-70">{s.description}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="relative -mt-10 scroll-mt-24 rounded-t-[2.5rem] bg-night py-20 md:rounded-t-[4rem] md:py-28">
        <div className="mx-auto w-[min(1200px,92%)]">
          <div className="relative grid gap-12 overflow-hidden rounded-[32px] bg-brand p-[clamp(24px,5vw,64px)] text-night shadow-[14px_14px_0_var(--color-accent)] lg:grid-cols-[1.1fr_1fr]">
            <div>
              <Reveal>
                <p className="font-mono text-xs tracking-[0.3em] text-night/60 uppercase">(05) {c.contact.kicker}</p>
                <h2 className="mt-5 font-display text-[clamp(64px,10vw,150px)] leading-[0.84] font-black uppercase">{c.contact.title}</h2>
                <p className="mt-6 max-w-[18em] font-serif text-[clamp(24px,2.6vw,34px)] leading-[1.1]">{c.contact.text}</p>
              </Reveal>
              {socialLinks(c.contact).length > 0 && (
                <Reveal delay={0.1}>
                  <ul className="mt-8">
                    {socialLinks(c.contact).map((l) => (
                      <li key={l.label} className="flex flex-wrap items-center justify-between gap-3 border-t border-night/25 py-3.5">
                        <span className="font-mono text-xs tracking-widest text-night/60 uppercase">{l.label}</span>
                        <a
                          href={l.href}
                          {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="btn-pop rounded-full border-[1.5px] border-night px-4 py-1.5 font-medium hover:bg-night hover:text-brand"
                        >
                          {l.value} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
            <Reveal delay={0.15}>
              <ContactForm services={c.services.items.map((s) => s.title)} />
            </Reveal>
          </div>
          <AccountInvite className="mt-10 md:mt-14" />
        </div>
      </section>
    </main>
  );
}

function Band({ tags, className, reverse }: { tags: string[]; className: string; reverse?: boolean }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {tags.map((t, i) => (
        <span key={i} className="flex items-center gap-8 pr-8 font-display text-4xl leading-none font-black uppercase md:text-[44px]">
          {reverse ? <span className="font-serif text-3xl font-normal normal-case italic md:text-4xl">{t}</span> : t}
          <span className="text-2xl">✺</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`-ml-[5%] w-[110%] overflow-hidden py-3.5 ${className}`}>
      <div className={`animate-marquee flex w-max hover:[animation-play-state:paused] ${reverse ? "[animation-direction:reverse]" : ""}`}>
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}

function SectionHead({ n, kicker, title, intro, light }: { n: string; kicker: string; title: string; intro: string; light?: boolean }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mb-16">
      <Reveal>
        <p className={`font-mono text-xs tracking-[0.3em] uppercase ${light ? "text-night/55" : "text-white/55"}`}>
          <span className={light ? "text-brand-ink" : "text-brand"}>({n})</span> {kicker}
        </p>
        <h2 className={`mt-4 max-w-[11em] font-display text-[clamp(56px,8.5vw,130px)] leading-[0.84] font-black uppercase ${light ? "" : "text-brand"}`}>{title}</h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.1}>
          <p className={`max-w-[15em] font-serif text-[clamp(22px,2.4vw,30px)] leading-[1.1] italic ${light ? "text-night/60" : "text-white/60"}`}>{intro}</p>
        </Reveal>
      )}
    </div>
  );
}
