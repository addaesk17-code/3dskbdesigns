# 3DSKB DESIGNS portfolio

Next.js site with an admin area for adding work and editing the site text.

- **Next.js 16** (App Router), Tailwind CSS 4, Motion for animation
- **Neon Postgres** for projects, site text and contact messages
- **Neon Auth** (Managed Better Auth) for the admin login
- **ImageKit** for images and video (resized, WebP/AVIF, CDN)
- Hosted on **Netlify**

Public pages are cached and served as static files. Saving in the admin refreshes them,
so visitors never wait on the database.

## Setup

1. **Neon**: create a project, then turn on **Auth** and **turn sign-up off** in its settings.
   Create the admin user in the Neon Console (Auth > Users).
2. **ImageKit**: create a free account and copy the URL endpoint and the public and private keys.
3. Copy `.env.example` to `.env.local` and fill it in. `ADMIN_EMAILS` must match the admin user's email.
4. Install and create the tables:

   ```bash
   npm install
   npm run db:setup
   npm run dev
   ```

5. Open http://localhost:3000/admin and sign in.

## Deploying on Netlify

Add every variable from `.env.example` under **Site configuration > Environment variables**,
then deploy. `netlify.toml` sets the build.

## Where things are

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Homepage |
| `src/app/work/[slug]` | Single project page |
| `src/app/admin` | Admin area (sign-in, projects, site content, messages, categories) |
| `src/app/admin/actions.ts` | Every admin change; each one checks the admin first |
| `src/lib/data.ts` | Database reads (cached for the public, checked for the admin) |
| `src/lib/content.ts` | Editable content types and the starting text |
| `db/schema.sql` | Tables |
