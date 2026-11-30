import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatThread } from "@/components/chat-thread";
import { adminChats, isThreadId } from "@/lib/chat";
import { telHref, whatsappHref } from "@/lib/links";
import { replyToChatAction } from "../../../actions";

export default async function ChatPage({ params }: PageProps<"/admin/chats/[id]">) {
  const id = Number((await params).id);
  if (!isThreadId(id)) notFound();
  const [customer, messages] = await Promise.all([adminChats.customer(id), adminChats.messages(id)]);
  if (!customer) notFound();
  const wa = whatsappHref(customer.phone);
  const tel = telHref(customer.phone);

  return (
    <div className="max-w-3xl">
      <Link href="/admin/chats" className="text-sm text-muted hover:text-ink">← All chats</Link>
      <h1 className="mt-2 font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">{customer.name}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {customer.email && <a href={`mailto:${encodeURIComponent(customer.email)}`} className="text-muted underline">{customer.email}</a>}
        {tel && <a href={tel} className="text-muted underline">{customer.phone}</a>}
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">
            WhatsApp ↗
          </a>
        )}
      </div>
      <div className="mt-6">
        <ChatThread
          initial={messages}
          me="admin"
          pollUrl={`/api/admin/chats/${id}/messages`}
          send={replyToChatAction.bind(null, id)}
          customer={{ name: customer.name, avatarUrl: customer.avatarUrl }}
          empty="No messages yet."
        />
      </div>
    </div>
  );
}
