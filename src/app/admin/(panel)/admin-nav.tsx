"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: "◐" },
  { href: "/admin/projects", label: "Projects", icon: "▦" },
  { href: "/admin/content", label: "Site content", icon: "✎" },
  { href: "/admin/chats", label: "Chats", icon: "◍" },
  { href: "/admin/messages", label: "Messages", icon: "✉" },
  { href: "/admin/categories", label: "Categories", icon: "◇" },
];

/** Sidebar links with an orange pill that slides to the current page. */
export function AdminNav({ unread, chats }: { unread: number; chats: number }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  return (
    <nav className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:mt-10 md:flex-col">
      {LINKS.map((l) => {
        const on = active(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={on ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-full px-4 py-2.5 text-sm whitespace-nowrap transition ${on ? "text-night" : "text-white/70 hover:text-white"}`}
          >
            {on && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
            <span aria-hidden className="relative w-4 text-center">{l.icon}</span>
            <span className="relative font-medium">{l.label}</span>
            {(() => {
              const n = l.href === "/admin/messages" ? unread : l.href === "/admin/chats" ? chats : 0;
              return n > 0 && <span className="relative ml-auto rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-on-accent">{n}</span>;
            })()}
          </Link>
        );
      })}
    </nav>
  );
}
