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

1. **Neon**: create a project and turn on **Auth**. Under email and password, keep sign-up **on**
   (customers create accounts), turn on **require email verification**, set the verification
   method to **code (OTP)**, and turn **off** sending a verification email on sign-up and on
   sign-in (the site emails its own code: sign-up sets the password with it). Turn off the
   organization plugin; the site doesn't use it.
   For production, add your own email provider (SMTP) so codes arrive reliably.
   Create the admin user in the Neon Console (Auth > Users) and mark the email verified.
   Only verified emails listed in `ADMIN_EMAILS` can open `/admin`. Also set `ADMIN_USER_IDS`
   to the admin's user id (Neon Console > Auth > Users), so admin is tied to that account.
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
| `src/app/account-actions.ts` | Customer sign-up, sign-in, email codes and password reset |
| `src/app/(site)/account` | Customer account (sign-in, sign-up, forgot-password sit beside it) |
| `src/lib/data.ts` | Database reads (cached for the public, checked for the admin) |
| `src/lib/content.ts` | Editable content types and the starting text |
| `db/schema.sql` | Tables |
