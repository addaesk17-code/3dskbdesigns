"use client";

import { useEffect } from "react";

const KEY = "palette";

function apply(p: string) {
  if (p === "b") document.documentElement.dataset.palette = "b";
  else delete document.documentElement.dataset.palette;
}

/**
 * Development-only switch for comparing colour palettes A and B.
 * shortcut: dev-only preview; delete it (and the unused palette in globals.css) once one is chosen.
 */
export function PaletteSwitch() {
  useEffect(() => {
    try {
      apply(localStorage.getItem(KEY) ?? "a");
    } catch {}
  }, []);
  const choose = (p: string) => {
    apply(p);
    try {
      localStorage.setItem(KEY, p);
    } catch {}
  };
  return (
    <div
      role="group"
      aria-label="Colour palette preview"
      className="fixed bottom-4 left-16 z-[80] flex items-center gap-1 rounded-full border-2 border-night bg-cream p-1 font-mono text-[11px] text-night shadow-[4px_4px_0_var(--color-night)]"
    >
      <span className="px-2 tracking-widest uppercase">Palette</span>
      <button onClick={() => choose("a")} className="pal-a rounded-full px-3 py-1.5 font-bold">A · Mint</button>
      <button onClick={() => choose("b")} className="pal-b rounded-full px-3 py-1.5 font-bold">B · Cobalt</button>
    </div>
  );
}
