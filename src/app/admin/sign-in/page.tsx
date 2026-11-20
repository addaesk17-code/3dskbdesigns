import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function SignInPage() {
  return (
    <main className="grain relative grid min-h-screen place-items-center overflow-hidden bg-night px-4 py-16 text-white">
      <div aria-hidden className="animate-float pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full bg-brand/25 blur-[120px]" />
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] text-center font-display text-[24vw] leading-none font-black whitespace-nowrap text-white/[0.04] uppercase select-none"
      >
        Studio
      </p>
      <svg aria-hidden viewBox="0 0 100 100" className="sticker top-[12%] left-[8%] hidden w-24 fill-accent sm:block">
        <path d="M50 4l9 26 27-12-12 27 26 9-26 9 12 27-27-12-9 26-9-26-27 12 12-27-26-9 26-9-12-27 27 12z" />
      </svg>

      <div className="animate-fade-up relative w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/logo.png" alt="" width={44} height={44} className="rounded-full bg-white object-contain p-0.5" priority />
          <p className="font-mono text-xs tracking-[0.25em] text-white/60 uppercase">
            <span className="pulse-dot mr-2 align-middle" />
            3DSKB Designs · Admin
          </p>
        </div>
        <div className="rounded-[28px] border-2 border-night bg-cream p-8 text-night shadow-[12px_12px_0_var(--color-brand)] md:p-10">
          <h1 className="font-display text-6xl leading-[0.85] font-black uppercase">
            Welcome <span className="font-serif font-normal normal-case italic text-brand-ink">back.</span>
          </h1>
          <p className="mt-3 font-serif text-xl text-night/60 italic">Sign in to add work and edit the site.</p>
          <SignInForm />
        </div>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-white/50 uppercase transition hover:text-brand">
          ← Back to the site
        </Link>
      </div>
    </main>
  );
}
