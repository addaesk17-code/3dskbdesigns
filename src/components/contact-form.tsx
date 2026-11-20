"use client";

import { useActionState, useState } from "react";
import { sendMessageAction } from "@/app/contact-action";

export function ContactForm({ services }: { services: string[] }) {
  const [state, action, pending] = useActionState(sendMessageAction, null);
  // When the visitor first touches the form: used to spot bots that submit instantly.
  const [startedAt, setStartedAt] = useState(0);
  const markStart = () => {
    if (!startedAt) setStartedAt(Date.now());
  };

  if (state?.ok) {
    return (
      <div role="status" className="animate-fade-up rounded-[2rem] bg-night p-10 text-center text-white">
        <p className="mx-auto grid size-16 place-items-center rounded-full bg-brand text-2xl text-night">✓</p>
        <p className="mt-5 font-display text-3xl font-bold">Thank you!</p>
        <p className="mt-2 text-white/70">Your request is in. We&apos;ll get back to you soon.</p>
      </div>
    );
  }

  const input = "font-sans normal-case tracking-normal w-full rounded-[14px] border-[1.5px] border-white/25 bg-white/[0.06] px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-white/35 focus:border-brand";
  return (
    <form action={action} onFocus={markStart} className="rounded-[24px] border-2 border-night bg-night p-7 text-white shadow-[8px_8px_0_var(--color-cream)] md:p-9">
      <h3 className="font-serif text-4xl">Start a project</h3>
      <input type="hidden" name="t" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <label className="font-mono text-[10px] tracking-widest text-white/50 uppercase">Your name
          <input name="name" required maxLength={100} autoComplete="name" className={`${input} mt-2`} />
        </label>
        <label className="font-mono text-[10px] tracking-widest text-white/50 uppercase">Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={`${input} mt-2`} />
        </label>
        <label className="font-mono text-[10px] tracking-widest text-white/50 uppercase sm:col-span-2">What do you need?
          <select name="service" className={`${input} mt-2 [&>option]:bg-night`}>
            {services.map((s) => <option key={s}>{s}</option>)}
            <option>Other</option>
          </select>
        </label>
        <label className="font-mono text-[10px] tracking-widest text-white/50 uppercase sm:col-span-2">Project details
          <textarea name="message" required minLength={10} maxLength={4000} rows={4} className={`${input} mt-2`} placeholder="Tell us a little about your project…" />
        </label>
      </div>
      {state?.error && <p role="alert" className="mt-3 text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-pop group mt-8 flex w-full items-center justify-between rounded-full bg-brand py-2 pr-2 pl-6 font-semibold text-night transition hover:bg-white disabled:opacity-60">
        {pending ? "Sending…" : "Send project request"}
        <span className="grid size-11 place-items-center rounded-full bg-night text-white transition duration-300 group-hover:rotate-45">↗</span>
      </button>
    </form>
  );
}
