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

/**
 * Records an attempt first, then counts it with the earlier ones, so requests sent at
 * the same moment can't all slip under the limit (checking before recording would let
 * a burst through). `over` is true once any key has more than `max` attempts within
 * `minutes`; `ids` are the new rows, for forget() when the attempt shouldn't count.
 */
export async function attempt(bucket: string, keys: string[], max: number, minutes: number): Promise<{ over: boolean; ids: number[] }> {
  const [inserted] = await sql().transaction((tx) => [
    tx`insert into rate_events (bucket, key) select ${bucket}, k from unnest(${keys}::text[]) as k returning id`,
    tx`delete from rate_events where created_at < now() - interval '1 day'`,
  ]);
  const counts = await Promise.all(keys.map((k) => countRecent(bucket, k, minutes)));
  return { over: counts.some((n) => n > max), ids: (inserted as { id: number | string }[]).map((r) => Number(r.id)) };
}

/** Removes attempts recorded by attempt(): a sign-in that succeeded, or one that never reached Neon. */
export async function forget(ids: number[]): Promise<void> {
  if (ids.length) await sql()`delete from rate_events where id = any(${ids}::bigint[])`;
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
