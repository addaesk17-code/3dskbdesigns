"use client";

import Link from "next/link";
import { Reveal } from "./reveal";
import { useSignedIn } from "./use-signed-in";

/** "Create an account / Sign in" invite for dark sections. Renders nothing (no gap) once signed in. */
export function AccountInvite({ className }: { className?: string }) {
  if (useSignedIn()) return null;
  return (
    <Reveal className={className}>
      <div className="flex flex-col gap-6 rounded-[28px] border-2 border-white/15 bg-white/[0.04] p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-white/60 uppercase">
            <span className="pulse-dot mr-2.5 align-middle" /> Free account
          </p>
          <p className="mt-3 font-display text-[clamp(34px,4.5vw,60px)] leading-[0.88] font-black uppercase">
            Message us <span className="text-brand">right here</span>
          </p>
          <p className="mt-3 max-w-[32em] text-white/70">
            Create a free account to chat with the designer on this site and keep all your messages in one place.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link href="/sign-up" className="btn-primary px-6 py-3 text-base">
            Create an account
          </Link>
          <Link href="/sign-in" className="btn border-white/40 px-6 py-3 text-base text-white hover:border-white hover:bg-white hover:text-night">
            Sign in
          </Link>
        </div>
      </div>
    </Reveal>
  );
}
