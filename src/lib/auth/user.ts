import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth } from "./server";

export type SiteUser = { id: string; email: string; name: string };

/** The signed-in customer (any verified account, admin included), or null. */
export async function getUser(): Promise<SiteUser | null> {
  await connection(); // per-request only: never prerendered or cached
  const { data } = await getAuth().getSession();
  const user = data?.user;
  if (!user?.email || user.emailVerified !== true) return null;
  return { id: user.id, email: user.email.toLowerCase(), name: user.name ?? "" };
}

/** For account pages and customer actions: sends anyone signed out to the sign-in page. */
export async function requireUser(): Promise<SiteUser> {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  return user;
}
