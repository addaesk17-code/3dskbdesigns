"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { ChatMessage } from "@/lib/chat";
import { imageUrl } from "@/lib/media";

type Side = "user" | "admin";
type Props = {
  initial: ChatMessage[];
  me: Side;
  pollUrl: string;
  send: (text: string) => Promise<{ message?: ChatMessage; error?: string }>;
  customer: { name: string; avatarUrl: string };
  empty: string;
};

const MAX = 2000;
const FAST = 5_000;
const SLOW = 30_000;
const PAUSE_AFTER = 10 * 60_000;

/** Merge by id, so a message that comes back from both send and poll shows once. */
function merge(list: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const seen = new Set(list.map((m) => m.id));
  const added = incoming.filter((m) => !seen.has(m.id));
  return added.length ? [...list, ...added].sort((a, b) => a.id - b.id) : list;
}

export function ChatThread({ initial, me, pollUrl, send, customer, empty }: Props) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const lastId = useRef(initial.at(-1)?.id ?? 0);
  const wakeRef = useRef<() => void>(() => {});
  const listRef = useRef<HTMLOListElement>(null);

  const add = (incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    lastId.current = Math.max(lastId.current, ...incoming.map((m) => m.id));
    setMessages((list) => merge(list, incoming));
  };

  // Poll for new messages: every 5s after activity, easing to 30s when quiet, only while
  // the tab is visible, and pausing after 10 quiet minutes (focus or sending wakes it).
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let delay = FAST;
    let lastActivity = Date.now();
    let inFlight = false;
    let alive = true;

    const poll = async () => {
      timer = undefined;
      if (document.hidden || !alive) return;
      inFlight = true;
      try {
        const res = await fetch(`${pollUrl}?after=${lastId.current}`, { cache: "no-store" });
        const data = res.ok ? ((await res.json()) as { messages: ChatMessage[] }) : { messages: [] };
        if (data.messages.length) {
          add(data.messages);
          delay = FAST;
          lastActivity = Date.now();
        } else {
          delay = Math.min(delay * 1.5, SLOW);
        }
      } catch {
        delay = SLOW; // offline or a blip: try again later
      } finally {
        inFlight = false;
      }
      if (alive && Date.now() - lastActivity < PAUSE_AFTER) timer = setTimeout(poll, delay);
    };

    const wake = () => {
      delay = FAST;
      lastActivity = Date.now();
      if (inFlight || !alive) return;
      clearTimeout(timer);
      void poll();
    };
    wakeRef.current = wake;
    const onVisible = () => !document.hidden && wake();

    timer = setTimeout(poll, FAST);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", wake);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", wake);
    };
  }, [pollUrl]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const submit = () => {
    const body = text.trim();
    if (!body || pending) return;
    setError("");
    startTransition(async () => {
      const res = await send(body);
      if (res.message) {
        add([res.message]);
        setText("");
        wakeRef.current();
      } else {
        setError(res.error ?? "Couldn't send. Try again.");
      }
    });
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-[24px] border-2 border-night bg-white">
      <ol ref={listRef} role="log" aria-live="polite" aria-label="Messages" className="flex h-[min(60vh,520px)] flex-col gap-4 overflow-y-auto p-4 md:p-6">
        {messages.length === 0 && <li className="m-auto max-w-xs text-center text-sm text-night/55">{empty}</li>}
        {messages.map((m) => {
          const mine = m.sender === me;
          return (
            <li key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
              <Avatar side={m.sender} customer={customer} />
              <div className={`max-w-[78%] ${mine ? "text-right" : ""}`}>
                <p
                  className={`inline-block rounded-2xl px-4 py-2.5 text-left text-sm whitespace-pre-wrap break-words ${
                    mine ? "rounded-br-sm bg-brand text-night" : "rounded-bl-sm border border-night/10 bg-cream text-night"
                  }`}
                >
                  {m.body}
                </p>
                <time dateTime={m.createdAt} suppressHydrationWarning className="mt-1 block text-[11px] text-night/45">
                  {new Date(m.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 border-t-2 border-night/10 bg-cream/60 p-3"
      >
        <label htmlFor="chat-text" className="sr-only">Your message</label>
        <textarea
          id="chat-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={2}
          maxLength={MAX}
          placeholder="Type a message…"
          className="field min-h-12 flex-1 resize-none"
        />
        <button type="submit" disabled={pending || !text.trim()} className="btn-primary shrink-0">
          {pending ? "Sending…" : "Send"}
        </button>
      </form>
      {error && <p role="alert" className="border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function Avatar({ side, customer }: { side: Side; customer: Props["customer"] }) {
  if (side === "admin") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/logo.png" alt="Designer" className="size-8 shrink-0 rounded-full border border-night/15 bg-white object-contain p-0.5" />;
  }
  if (customer.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl(customer.avatarUrl, 96)} alt={customer.name} className="size-8 shrink-0 rounded-full border border-night/15 object-cover" />;
  }
  return (
    <span aria-label={customer.name} className="grid size-8 shrink-0 place-items-center rounded-full bg-night font-display text-sm font-black text-brand uppercase">
      {customer.name.trim().charAt(0) || "?"}
    </span>
  );
}
