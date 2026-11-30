import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { admin } from "@/lib/data";
import { adminChats } from "@/lib/chat";
import { signOutAction } from "../actions";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-cream font-mono text-xs tracking-widest text-night/50 uppercase">
          Loading…
        </div>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [unread, chats] = await Promise.all([admin.unreadCount(), adminChats.unreadCount()]);
  return (
    <div className="min-h-screen bg-cream text-night md:grid md:grid-cols-[250px_1fr]">
      <aside className="grain bg-night p-4 text-white md:sticky md:top-0 md:flex md:h-screen md:flex-col md:p-6">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src="/logo.png" alt="" width={38} height={38} className="rounded-full bg-white object-contain p-0.5" />
          <span className="font-display text-2xl leading-none font-black uppercase">
            3DSKB <span className="text-brand">Admin</span>
          </span>
        </Link>
        <AdminNav unread={unread} chats={chats} />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs text-white/60 md:mt-auto md:flex-col md:items-start">
          <span className="max-w-full truncate font-mono">{user.email}</span>
          <Link href="/" target="_blank" className="transition hover:text-brand">View site ↗</Link>
          <form action={signOutAction}>
            <button className="transition hover:text-brand">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="animate-fade-up p-4 md:p-10 lg:p-14">{children}</main>
    </div>
  );
}
