"use client";

import { usePathname } from "next/navigation";

export function ChatIcon({ className = "size-8 md:size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .9a4 4 0 0 1-1.8-1.8l.9-1-1-2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Floating WhatsApp button, bottom-right on every public page. Pure CSS, no JavaScript. */
export function WhatsAppFab({ href }: { href: string }) {
  // The account page has its own chat box, and this button would cover its Send button on phones.
  if (usePathname().startsWith("/account")) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="animate-fade-up group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-3 [animation-delay:1.6s] md:right-6 md:bottom-6"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full border-2 border-night bg-cream px-4 py-2 text-sm font-semibold whitespace-nowrap text-night opacity-0 shadow-[3px_3px_0_var(--color-night)] transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block">
        Chat with us
      </span>
      <span className="relative grid size-14 place-items-center rounded-full border-2 border-night bg-[#25d366] text-night shadow-[4px_4px_0_var(--color-night)] transition duration-300 group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:shadow-[6px_6px_0_var(--color-night)] md:size-16">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30 [animation-duration:2.4s]" />
        <ChatIcon className="relative size-7 md:size-8" />
      </span>
    </a>
  );
}
