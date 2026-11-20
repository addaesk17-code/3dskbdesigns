import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth } from "./server";

/** Emails allowed into /admin, from ADMIN_EMAILS (comma separated). */
function allowedEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export type AdminUser = { id: string; email: string; name: string };

/** The signed-in admin, or null. Never trust the UI: every admin action calls this. */
export async function getAdmin(): Promise<AdminUser | null> {
  await connection(); // per-request only: never prerendered or cached
  const { data } = await getAuth().getSession();
  const user = data?.user;
  const email = user?.email?.toLowerCase();
  // A verified email is required: an unverified account using the owner's
  // address (e.g. if sign-up were ever re-enabled) must never become admin.
  if (!user || !email || user.emailVerified !== true || !allowedEmails().includes(email)) return null;
  return { id: user.id, email, name: user.name ?? "" };
}

/** For pages and server actions: sends anyone who isn't the admin to the sign-in page. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/sign-in");
  return admin;
}
