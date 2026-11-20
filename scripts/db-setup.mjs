// Creates the tables and seeds the starting content and categories.
// Run with: npm run db:setup   (reads DATABASE_URL from .env.local)
// Safe to run again: it never overwrites content or categories that already exist.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}
const sql = neon(url);

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
// Split on semicolons at line ends; the schema has no functions or quoted semicolons.
for (const statement of schema.split(/;\s*$/m).map((s) => s.replace(/^\s*--.*$/gm, "").trim()).filter(Boolean)) {
  await sql.query(statement);
}

const categories = [
  ["branding", "Branding"],
  ["flyers", "Flyers"],
  ["social-media", "Social Media"],
  ["corporate", "Corporate"],
  ["print", "Print"],
  ["packaging", "Packaging"],
];
const [{ n }] = await sql`select count(*)::int as n from categories`;
if (n === 0) {
  for (const [i, [slug, name]] of categories.entries()) {
    await sql`insert into categories (slug, name, sort) values (${slug}, ${name}, ${i})`;
  }
}

// Empty object = "use the defaults from src/lib/content.ts" until the admin saves.
await sql`insert into site_content (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing`;

console.log("Database ready.");
