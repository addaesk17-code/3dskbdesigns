import { admin } from "@/lib/data";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteMessageAction, setMessageReadAction } from "../../actions";

export default async function MessagesPage() {
  const messages = await admin.messages();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl leading-[0.9] font-black uppercase md:text-6xl">Messages</h1>
      <p className="mt-1 text-sm text-muted">Project requests sent from the contact form.</p>
      {messages.length === 0 ? (
        <p className="mt-8 rounded-[20px] border-2 border-dashed border-night/25 bg-white p-10 text-center text-sm text-muted">No messages yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-xl border bg-white p-5 ${m.read ? "border-line" : "border-brand"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {m.name} <a href={`mailto:${encodeURIComponent(m.email)}`} className="text-sm font-normal text-muted underline">{m.email}</a>
                </p>
                <time className="text-xs text-muted" dateTime={m.createdAt}>
                  {new Date(m.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                </time>
              </div>
              {m.service && <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-brand">{m.service}</p>}
              <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
              <div className="mt-4 flex gap-2">
                <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Re: your project request")}`} className="btn-primary px-3 py-1 text-xs">Reply</a>
                <form action={setMessageReadAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="read" value={String(!m.read)} />
                  <button className="btn-ghost px-3 py-1 text-xs">{m.read ? "Mark unread" : "Mark read"}</button>
                </form>
                <form action={deleteMessageAction} className="ml-auto">
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton message="Delete this message?" className="btn-danger px-3 py-1 text-xs">Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
