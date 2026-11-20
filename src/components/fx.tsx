"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

/** Thin orange bar along the top that fills as you scroll down the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-brand" />;
}

/** Pulls its child gently toward the pointer, like a magnet. */
export function Magnetic({ children, strength = 0.35, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.div
      className={`inline-block ${className ?? ""}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** A soft orange light that follows the mouse inside its parent (the hero). */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(-999), { stiffness: 60, damping: 18 });
  const y = useSpring(useMotionValue(-999), { stiffness: 60, damping: 18 });
  // Listen on the window so the glow keeps following over the hero's text and buttons.
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r || e.pointerType !== "mouse") return;
      x.set(e.clientX - r.left);
      y.set(e.clientY - r.top);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, x, y]);
  if (reduce) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      <motion.div
        style={{ x, y }}
        className="pointer-events-none absolute -top-[260px] -left-[260px] size-[520px] rounded-full bg-brand/25 blur-[110px]"
      />
    </div>
  );
}

/** A statement that lights up word by word as it scrolls through the screen. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduce}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range, still }: { children: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity: still ? 1 : opacity }} className="inline-block pr-[0.25em]">
      {children}
    </motion.span>
  );
}

/** A hand-drawn line (squiggle, circle) that draws itself when it scrolls into view. */
export function Drawn({ d, viewBox, className, stroke = "currentColor", width = 4 }: { d: string; viewBox: string; className?: string; stroke?: string; width?: number }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox={viewBox} preserveAspectRatio="none" aria-hidden className={`pointer-events-none overflow-visible ${className ?? ""}`}>
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay: 0.3, ease: "easeOut" }}
      />
    </svg>
  );
}

export const SQUIGGLE = "M2 8 Q14 0 26 8 T50 8 T74 8 T98 8 T122 8 T146 8 T170 8 T198 8";
export const CIRCLE = "M8 30 C 6 10, 70 2, 152 4 S 296 12, 294 32 S 228 58, 148 56 S 2 50, 8 30 Z";

export type FanCard = { key: string; href: string; label: string; img?: string; poster?: { word: string; tone: string; n: string } };

/** Cards fanned out like a hand: they deal in, spread on hover and lean with the mouse. */
export function PosterFan({ cards, children }: { cards: FanCard[]; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mid = (cards.length - 1) / 2;
  return (
    <div
      ref={ref}
      className="fan"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        e.currentTarget.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--px", "0");
        e.currentTarget.style.setProperty("--py", "0");
      }}
    >
      {cards.map((c, idx) => {
        const i = idx - mid;
        const style = { "--i": i, "--dy": Math.abs(i) * 0.06, "--z": 10 - Math.abs(Math.round(i)), "--k": Math.abs(Math.round(i)) } as React.CSSProperties;
        return (
          <a key={c.key} href={c.href} className="pc" style={style} aria-label={c.label}>
            {c.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.img} alt="" className="size-full rounded-2xl border-[5px] border-cream bg-cream object-cover shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)]" />
            ) : c.poster ? (
              <span className={`flex size-full flex-col justify-between overflow-hidden rounded-2xl border-[5px] border-cream p-3 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)] ${c.poster.tone}`}>
                <span className="flex justify-between font-mono text-[9px] tracking-widest uppercase opacity-70">
                  <span>3DSKB</span>
                  <span>{c.poster.n}</span>
                </span>
                <span aria-hidden className="mx-auto aspect-square w-3/5 rounded-full bg-current opacity-20" />
                <span className="font-display text-[calc(var(--w)*0.14)] leading-[0.9] font-black uppercase">{c.poster.word}</span>
              </span>
            ) : null}
            <span className="pl rounded-full bg-accent px-3 py-1 font-mono text-[10px] tracking-widest text-on-accent uppercase">{c.label}</span>
          </a>
        );
      })}
      {children}
    </div>
  );
}
