import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "./db";

/** The visitor's IP. Netlify sets x-nf-client-connection-ip itself, so it can't be spoofed there. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-nf-client-connection-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown"
  );
}

/** Keyed hash so raw IPs and emails are never stored in rate_events. */
export function hashKey(value: string): string {
  const salt = process.env.RATE_LIMIT_SALT || process.env.NEON_AUTH_COOKIE_SECRET || "";
  return createHash("sha256").update(`${salt}:${value.toLowerCase()}`).digest("hex").slice(0, 40);
}

/** How many events this key has in the bucket within the last `minutes`. */
export async function countRecent(bucket: string, key: string, minutes: number): Promise<number> {
  const rows = (await sql()`
    select count(*)::int as n from rate_events
    where bucket = ${bucket} and key = ${key}
      and created_at > now() - make_interval(mins => ${minutes})`) as { n: number }[];
  return rows[0]?.n ?? 0;
}

export async function recordEvent(bucket: string, ...keys: string[]): Promise<void> {
  const db = sql();
  await db.transaction((tx) => [
    ...keys.map((key) => tx`insert into rate_events (bucket, key) values (${bucket}, ${key})`),
    // Keep the table tiny: nothing needs events older than a day.
    tx`delete from rate_events where created_at < now() - interval '1 day'`,
  ]);
}

export async function clearEvents(bucket: string, key: string): Promise<void> {
  await sql()`delete from rate_events where bucket = ${bucket} and key = ${key}`;
}
