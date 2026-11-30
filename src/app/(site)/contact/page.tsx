import type { Metadata } from "next";
import { getContent } from "@/lib/data";
import { isEmail, telHref, whatsappHref } from "@/lib/links";
import { Reveal } from "@/components/reveal";
import { ContactForm } from "@/components/contact-form";
import { Drawn, Magnetic, SQUIGGLE } from "@/components/fx";
import { ChatIcon } from "@/components/whatsapp-fab";
import { AccountInvite } from "@/components/account-invite";

export const metadata: Metadata = {
  title: "Contact",
  description: "Chat with 3DSKB DESIGNS on WhatsApp, give us a call, or send a project request.",
};

export default async function ContactPage() {
  const c = await getContent();
  const wa = whatsappHref(c.contact.whatsapp, `Hi ${c.brand.name}, I'd like to talk about a design project.`);
  const tel = telHref(c.contact.phone);
  const email = isEmail(c.contact.email) ? c.contact.email : "";

  return (
    <main>
      {/* ---------- Header ---------- */}
      <section className="grain relative overflow-hidden pt-36 pb-16 md:pt-44 md:pb-20">
        <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-brand/25 blur-[120px]" />
        <svg aria-hidden viewBox="0 0 100 100" className="sticker top-32 right-[8%] hidden w-[clamp(60px,8vw,110px)] fill-accent md:block">
          <path d="M50 4l9 26 27-12-12 27 26 9-26 9 12 27-27-12-9 26-9-26-27 12 12-27-26-9 26-9-12-27 27 12z" />
        </svg>
        <div className="relative mx-auto w-[min(1200px,92%)]">
          <p className="animate-fade-up font-mono text-xs tracking-[0.3em] text-white/60 uppercase [animation-delay:0.2s]">
            <span className="pulse-dot mr-2.5 align-middle" /> {c.contact.kicker}
          </p>
          <h1 className="mt-5 font-display text-[clamp(72px,15vw,220px)] leading-[0.82] font-black text-brand uppercase">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="animate-rise block [animation-delay:0.3s]">Let&apos;s talk.</span>
            </span>
          </h1>
          <p className="animate-fade-up mt-8 max-w-[22em] font-serif text-[clamp(26px,3vw,40px)] leading-[1.1] [animation-delay:0.5s]">
            The quickest way to reach us is a{" "}
            <span className="relative inline-block text-brand italic">
              message or a call
              <Drawn d={SQUIGGLE} viewBox="0 0 200 14" stroke="var(--color-accent)" width={5} className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-full" />
            </span>
            .
          </p>
        </div>
      </section>

      {/* ---------- WhatsApp + Call ---------- */}
      <section className="pb-24 md:pb-32">
        <div className="mx-auto grid w-[min(1200px,92%)] gap-8 md:grid-cols-2 md:gap-10">
          <ActionCard
            href={wa}
            external
            tone="bg-cream text-night shadow-[10px_10px_0_var(--color-brand)] hover:shadow-[16px_16px_0_var(--color-brand)]"
            badge="bg-[#25d366] text-night"
            icon={<ChatIcon />}
            label="WhatsApp"
            title="Chat on WhatsApp"
            value={c.contact.whatsapp}
            hint="Opens WhatsApp with a message ready to send."
            delay={0}
          />
          <ActionCard
            href={tel}
            tone="bg-brand text-night shadow-[10px_10px_0_var(--color-cream)] hover:shadow-[16px_16px_0_var(--color-cream)]"
            badge="bg-night text-brand"
            icon={<PhoneIcon />}
            label="Phone"
            title="Give us a call"
            value={c.contact.phone}
            hint="Tap to call from your phone."
            delay={0.1}
          />
        </div>
        <AccountInvite className="mx-auto mt-8 w-[min(1200px,92%)] md:mt-10" />
        {email && (
          <Reveal className="mx-auto mt-10 w-[min(1200px,92%)]">
            <p className="font-mono text-xs tracking-widest text-white/50 uppercase">
              Or email{" "}
              <a href={`mailto:${email}`} className="text-white underline decoration-brand decoration-2 underline-offset-4 hover:text-brand">
                {email}
              </a>
            </p>
          </Reveal>
        )}
      </section>

      {/* ---------- Written request ---------- */}
      <section className="relative rounded-t-[2.5rem] bg-cream py-24 text-night md:rounded-t-[4rem] md:py-32">
        <div className="mx-auto grid w-[min(1200px,92%)] items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.3em] text-night/55 uppercase">
              <span className="text-brand-ink">(02)</span> Prefer to write?
            </p>
            <h2 className="mt-4 font-display text-[clamp(56px,8vw,120px)] leading-[0.84] font-black uppercase">Send a project request</h2>
            <p className="mt-6 max-w-[18em] font-serif text-[clamp(22px,2.4vw,30px)] leading-[1.1] text-night/65 italic">{c.contact.text}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ContactForm services={c.services.items.map((s) => s.title)} />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function ActionCard({
  href, external, tone, badge, icon, label, title, value, hint, delay,
}: {
  href: string | null; external?: boolean; tone: string; badge: string; icon: React.ReactNode;
  label: string; title: string; value: string; hint: string; delay: number;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className={`grid size-16 place-items-center rounded-full border-2 border-night md:size-20 ${badge}`}>{icon}</span>
        <span className="font-mono text-[11px] tracking-widest uppercase opacity-60">{label}</span>
      </div>
      <p className="mt-14 mb-6 font-display text-[clamp(48px,6vw,84px)] leading-[0.85] font-black uppercase">{title}</p>
      <div className="mt-auto flex items-end justify-between gap-4 border-t-2 border-night/80 pt-4">
        <div>
          <p className="font-serif text-2xl md:text-3xl">{href ? value : "Coming soon"}</p>
          <p className="mt-1 text-sm opacity-65">{href ? hint : "Send a written request below in the meantime."}</p>
        </div>
        {href && (
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-night text-2xl text-white transition duration-500 group-hover:-rotate-45">
            →
          </span>
        )}
      </div>
    </>
  );
  const card = `group flex h-full flex-col rounded-[28px] border-2 border-night p-7 transition duration-300 md:p-10 ${tone}`;
  return (
    <Reveal delay={delay} className="h-full">
      {href ? (
        <Magnetic strength={0.08} className="block h-full">
          <a
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`${card} hover:-translate-y-1 hover:-rotate-1`}
          >
            {body}
          </a>
        </Magnetic>
      ) : (
        <div className={`${card} cursor-default`}>{body}</div>
      )}
    </Reveal>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-8 md:size-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 3.5h3.2l1.6 4.2-2 1.4a11 11 0 0 0 7.1 7.1l1.4-2 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z" />
    </svg>
  );
}
