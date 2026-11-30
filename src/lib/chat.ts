import "server-only";
import { requireAdmin } from "./auth/admin";
import type { SiteUser } from "./auth/user";
import { sql } from "./db";

// Customer chats with the designer, plus the profile details the site keeps.
// Customer functions take the signed-in SiteUser (from getUser/requireUser) and only
// ever touch that user's own thread. Admin functions check the admin themselves.

export type ChatMessage = { id: number; sender: "user" | "admin"; body: string; createdAt: string };
export type Profile = { name: string; email: string; phone: string; avatarUrl: string };
export type ChatSummary = Profile & { id: number; lastMessageAt: string; unread: number; preview: string };

type Row = Record<string, unknown>;
export const MAX_MESSAGE = 2000;

/** Thread ids are Postgres ints; anything else (Infinity, 1e300, -1) is not a thread. */
export const isThreadId = (n: number) => Number.isSafeInteger(n) && n > 0 && n <= 2_147_483_647;
/** The `?after=` message id from a poll, or 0 when missing or odd. */
export function afterParam(value: string | null): number {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

const toMessage = (r: Row): ChatMessage => ({
  id: Number(r.id),
  sender: r.sender as "user" | "admin",
  body: r.body as string,
  createdAt: new Date(r.created_at as string).toISOString(),
});

async function messagesIn(conversationId: number, afterId: number): Promise<ChatMessage[]> {
  // Newest 200 on first load; after that only what's new.
  const rows = (await sql()`
    select * from (
      select id, sender, body, created_at from chat_messages
      where conversation_id = ${conversationId} and id > ${afterId}
      order by id desc limit 200
    ) m order by id`) as Row[];
  return rows.map(toMessage);
}

async function insertMessage(conversationId: number, sender: "user" | "admin", body: string): Promise<ChatMessage> {
  const db = sql();
  const [inserted] = await db.transaction((tx) => [
    tx`insert into chat_messages (conversation_id, sender, body)
       values (${conversationId}, ${sender}, ${body})
       returning id, sender, body, created_at`,
    sender === "user"
      ? tx`update conversations set last_message_at = now(), admin_unread = admin_unread + 1 where id = ${conversationId}`
      : tx`update conversations set last_message_at = now(), user_unread = user_unread + 1 where id = ${conversationId}`,
  ]);
  return toMessage((inserted as Row[])[0]);
}

// ---------- customer ----------

async function threadOf(user: SiteUser): Promise<number | null> {
  const rows = (await sql()`select id from conversations where user_id = ${user.id}`) as Row[];
  return rows[0] ? Number(rows[0].id) : null;
}

/** The user's messages after `afterId`, marking the designer's replies as read. */
export async function myMessages(user: SiteUser, afterId = 0): Promise<ChatMessage[]> {
  const id = await threadOf(user);
  if (id === null) return [];
  const [messages] = await Promise.all([
    messagesIn(id, afterId),
    sql()`update conversations set user_unread = 0 where id = ${id} and user_unread > 0`,
  ]);
  return messages;
}

export async function sendMyMessage(user: SiteUser, body: string): Promise<ChatMessage> {
  const rows = (await sql()`
    insert into conversations (user_id) values (${user.id})
    on conflict (user_id) do update set user_id = excluded.user_id
    returning id`) as Row[];
  return insertMessage(Number(rows[0].id), "user", body);
}

/** Name and email come fresh from Neon Auth (the session copy can lag after an edit). */
export async function myProfile(user: SiteUser): Promise<Profile> {
  const rows = (await sql()`
    select u.name, u.email, coalesce(p.phone, '') as phone, coalesce(p.avatar_url, '') as avatar_url
    from neon_auth."user" u left join customer_profiles p on p.user_id = u.id
    where u.id = ${user.id}`) as Row[];
  const r = rows[0];
  return {
    name: (r?.name as string) ?? user.name,
    email: (r?.email as string) ?? user.email,
    phone: (r?.phone as string) ?? "",
    avatarUrl: (r?.avatar_url as string) ?? "",
  };
}

export async function savePhone(user: SiteUser, phone: string): Promise<void> {
  await sql()`
    insert into customer_profiles (user_id, phone) values (${user.id}, ${phone})
    on conflict (user_id) do update set phone = excluded.phone, updated_at = now()`;
}

/**
 * Saves the new photo and returns the file it replaced, in one statement: the row lock
 * makes two uploads at once queue up, so each removes exactly the photo before it.
 */
export async function saveAvatar(user: SiteUser, url: string, fileId: string): Promise<string> {
  const rows = (await sql()`
    with old as (select avatar_file_id from customer_profiles where user_id = ${user.id} for update)
    insert into customer_profiles (user_id, avatar_url, avatar_file_id)
    -- reading from old here makes Postgres take the lock before writing
    select ${user.id}, ${url}, ${fileId} from (select 1) one left join old on true
    on conflict (user_id) do update
      set avatar_url = excluded.avatar_url, avatar_file_id = excluded.avatar_file_id, updated_at = now()
    returning (select avatar_file_id from old) as old_file_id`) as Row[];
  return (rows[0]?.old_file_id as string | null) ?? "";
}

// ---------- admin ----------

const toProfile = (r: Row): Profile => ({
  name: (r.name as string | null) ?? "Deleted account",
  email: (r.email as string | null) ?? "",
  phone: (r.phone as string | null) ?? "",
  avatarUrl: (r.avatar_url as string | null) ?? "",
});

export const adminChats = {
  list: async (): Promise<ChatSummary[]> => {
    await requireAdmin();
    const rows = (await sql()`
      select c.id, c.last_message_at, c.admin_unread, u.name, u.email, p.phone, p.avatar_url,
             (select body from chat_messages m where m.conversation_id = c.id order by m.id desc limit 1) as preview
      from conversations c
      left join neon_auth."user" u on u.id = c.user_id
      left join customer_profiles p on p.user_id = c.user_id
      order by c.last_message_at desc limit 200`) as Row[];
    return rows.map((r) => ({
      ...toProfile(r),
      id: Number(r.id),
      lastMessageAt: new Date(r.last_message_at as string).toISOString(),
      unread: Number(r.admin_unread),
      preview: (r.preview as string | null) ?? "",
    }));
  },
  /** The customer behind a thread, or null if there's no such thread. */
  customer: async (id: number): Promise<Profile | null> => {
    await requireAdmin();
    const rows = (await sql()`
      select u.name, u.email, p.phone, p.avatar_url
      from conversations c
      left join neon_auth."user" u on u.id = c.user_id
      left join customer_profiles p on p.user_id = c.user_id
      where c.id = ${id}`) as Row[];
    return rows[0] ? toProfile(rows[0]) : null;
  },
  /** Messages after `afterId`, marking the customer's messages as read. */
  messages: async (id: number, afterId = 0): Promise<ChatMessage[]> => {
    await requireAdmin();
    const [messages] = await Promise.all([
      messagesIn(id, afterId),
      sql()`update conversations set admin_unread = 0 where id = ${id} and admin_unread > 0`,
    ]);
    return messages;
  },
  reply: async (id: number, body: string): Promise<ChatMessage | null> => {
    await requireAdmin();
    const exists = (await sql()`select 1 from conversations where id = ${id}`) as Row[];
    return exists.length ? insertMessage(id, "admin", body) : null;
  },
  unreadCount: async (): Promise<number> => {
    await requireAdmin();
    const rows = (await sql()`select count(*)::int as n from conversations where admin_unread > 0`) as Row[];
    return Number(rows[0]?.n ?? 0);
  },
};
