// Set (or reset) the password of an existing Neon Auth user, typed in your own terminal.
// Usage: npm run admin:password -- someone@example.com
// The app has no public sign-up or reset pages, so this is how the admin gets a password.
import { createInterface } from "node:readline";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "@better-auth/utils/password";

const email = (process.argv[2] ?? process.env.ADMIN_EMAILS?.split(",")[0] ?? "").trim().toLowerCase();
if (!email) throw new Error("Pass the admin email: npm run admin:password -- you@example.com");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing from .env.local");
// Only accept typed input: piped passwords end up in files and shell history.
if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error("Run this in a terminal and type the password.");

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = (s) => { if (!muted) rl.output.write(s); };
    rl.question(question, (answer) => { rl.output.write("\n"); rl.close(); resolve(answer); });
    muted = true;
  });
}

const sql = neon(process.env.DATABASE_URL);
const [user] = await sql`select id from neon_auth."user" where lower(email) = ${email}`;
if (!user) throw new Error(`No Neon Auth user with email ${email}`);

const password = await askHidden(`New password for ${email}: `);
if (password.length < 12) throw new Error("Use at least 12 characters.");
if ((await askHidden("Type it again: ")) !== password) throw new Error("The passwords don't match.");

const hash = await hashPassword(password);
// One transaction: the new password and signing out old sessions happen together or not at all.
await sql.transaction([
  sql`update neon_auth.account set password = ${hash}, "updatedAt" = now()
      where "userId" = ${user.id} and "providerId" = 'credential'`,
  sql`insert into neon_auth.account ("accountId", "providerId", "userId", password, "updatedAt")
      select ${user.id}, 'credential', ${user.id}, ${hash}, now()
      where not exists (select 1 from neon_auth.account
                        where "userId" = ${user.id} and "providerId" = 'credential')`,
  sql`delete from neon_auth.session where "userId" = ${user.id}`,
]);
console.log(`Password set for ${email}.`);
