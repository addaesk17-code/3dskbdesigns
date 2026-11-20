import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

export const hasDb = () => Boolean(process.env.DATABASE_URL);

/** Tagged-template SQL over Neon's HTTP driver (no pool, fits serverless). */
export function sql() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  client ??= neon(process.env.DATABASE_URL);
  return client;
}
