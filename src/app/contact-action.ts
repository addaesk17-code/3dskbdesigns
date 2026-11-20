"use server";

import { hasDb, sql } from "@/lib/db";
import { clientIp, countRecent, hashKey, recordEvent } from "@/lib/rate-limit";
import { isEmail } from "@/lib/links";

export type ContactState = { ok?: boolean; error?: string } | null;


const PER_IP_PER_HOUR = 3;
const PER_EMAIL_PER_HOUR = 3;
const ALL_PER_HOUR = 30; // overall cap, so a botnet can't fill the free database
const KEEP_DAYS = 365;

export async function sendMessageAction(_prev: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string, max: number) => {
    const v = form.get(k);
    return typeof v === "string" ? v.trim().slice(0, max) : "";
  };

  // Honeypot: people never see or fill this field; bots usually do. Pretend it worked.
  if (get("website", 200)) return { ok: true };

  // Form timer, set when the visitor first touches the form.
  const startedAt = Number(form.get("t"));
  const elapsed = Date.now() - startedAt;
  if (!startedAt || elapsed > 24 * 60 * 60 * 1000) {
    return { error: "Something went wrong. Please reload the page and try again." };
  }
  if (elapsed < 3000) return { ok: true }; // too fast for a person

  const name = get("name", 100);
  const email = get("email", 200);
  const service = get("service", 120);
  const body = get("message", 4000);
  if (!name || !isEmail(email) || body.length < 10) {
    return { error: "Please add your name, a valid email and a few words about the project." };
  }
  if (!hasDb()) return { error: "Messages aren't set up yet. Please email us directly." };

  const ipKey = hashKey(await clientIp());
  const db = sql();
  const [byIp, byEmail, total] = await Promise.all([
    countRecent("contact", ipKey, 60),
    db`select count(*)::int as n from messages
       where lower(email) = lower(${email}) and created_at > now() - interval '1 hour'`,
    db`select count(*)::int as n from messages where created_at > now() - interval '1 hour'`,
  ]);
  const n = (rows: unknown) => (rows as { n: number }[])[0]?.n ?? 0;
  if (byIp >= PER_IP_PER_HOUR || n(byEmail) >= PER_EMAIL_PER_HOUR) {
    return { error: "Thanks, we already have your messages. We'll be in touch soon." };
  }
  if (n(total) >= ALL_PER_HOUR) {
    return { error: "We're getting a lot of messages right now. Please try again in an hour." };
  }

  await db.transaction((tx) => [
    tx`insert into messages (name, email, service, body) values (${name}, ${email}, ${service}, ${body})`,
    tx`delete from messages where created_at < now() - make_interval(days => ${KEEP_DAYS})`,
  ]);
  await recordEvent("contact", ipKey);
  return { ok: true };
}
