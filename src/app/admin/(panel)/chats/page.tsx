import Link from "next/link";
import { adminChats } from "@/lib/chat";
import { imageUrl } from "@/lib/media";

export default async function ChatsPage() {
  const chats = await adminChats.list();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Chats</h1>
      <p className="mt-1 text-sm text-muted">Messages from customers with an account. Reply and they see it on their account page.</p>
      {chats.length === 0 ? (
        <p className="mt-8 rounded-[20px] border-2 border-dashed border-night/25 bg-white p-10 text-center text-sm text-muted">No chats yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {chats.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/chats/${c.id}`}
                className={`flex items-center gap-4 rounded-xl border bg-white p-4 transition hover:border-night ${c.unread ? "border-brand" : "border-line"}`}
              >
                {c.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(c.avatarUrl, 96)} alt="" className="size-11 shrink-0 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-night font-display text-lg font-black text-brand uppercase">
                    {c.name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate font-semibold">{c.name}</p>
                    <time className="shrink-0 text-xs text-muted" dateTime={c.lastMessageAt}>
                      {new Date(c.lastMessageAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                  <p className="truncate text-sm text-muted">{c.preview}</p>
                </div>
                {c.unread > 0 && (
                  <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-on-accent">{c.unread} new</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
