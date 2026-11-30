"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useSignedIn } from "./use-signed-in";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" },
  { href: "/#process", label: "Process" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Hide while reading down the page, come back as soon as the visitor scrolls up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 400 && y > prev && !open);
  });
  const [first, ...rest] = name.split(" ");
  const close = () => setOpen(false);
  const signedIn = useSignedIn();
  const menuLinks = [
    ...LINKS,
    ...(signedIn
      ? [{ href: "/account", label: "Account" }]
      : [{ href: "/sign-in", label: "Sign in" }, { href: "/sign-up", label: "Sign up" }]),
  ];

  return (
    <>
      <motion.header
        animate={{ y: hidden && !reduce ? "-120%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3"
      >
        <nav
          className={`mx-auto flex h-14 w-[min(1200px,100%)] items-center justify-between gap-6 rounded-full pr-2 pl-2 text-white transition-all duration-500 md:h-16 ${
            scrolled || open ? "border border-white/10 bg-night/70 shadow-2xl shadow-black/30 backdrop-blur-xl" : "border border-transparent"
          }`}
        >
          <Link href="/" className="flex items-center gap-3 font-display text-sm font-extrabold tracking-wide md:text-base" onClick={close}>
            <Image src="/logo.png" alt="" width={40} height={40} className="rounded-full bg-white object-contain p-0.5" priority />
            <span>
              {first} <span className="text-brand">{rest.join(" ")}</span>
            </span>
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {LINKS.slice(0, 4).map((l) => (
              <Link key={l.href} href={l.href} className="group relative rounded-full px-4 py-2 text-sm font-medium text-white/75 transition hover:text-white">
                {l.label}
                <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
            {signedIn ? (
              <Link href="/account" className="rounded-full px-4 py-2 text-sm font-medium text-white/75 transition hover:text-white">
                Account
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="rounded-full px-4 py-2 text-sm font-medium text-white/75 transition hover:text-white">
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="hidden rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-night lg:inline-flex"
                >
                  Sign up
                </Link>
              </>
            )}
            <Link href="/contact" className="ml-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-white">
              Let&apos;s talk
            </Link>
          </div>
          <button
            className="grid size-11 place-items-center rounded-full bg-white/10 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ clipPath: "circle(0% at 92% 40px)" }}
            animate={{ clipPath: "circle(150% at 92% 40px)" }}
            exit={{ clipPath: "circle(0% at 92% 40px)" }}
            transition={{ duration: reduce ? 0 : 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="grain fixed inset-0 z-40 flex flex-col justify-center bg-night px-8 text-white md:hidden"
          >
            <ul className="space-y-2">
              {menuLinks.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.2 + i * 0.06, duration: 0.5 }}
                >
                  <Link href={l.href} onClick={close} className="flex items-baseline gap-4 font-display text-5xl font-bold tracking-tight">
                    <span className="font-mono text-xs text-brand">{String(i + 1).padStart(2, "0")}</span>
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
