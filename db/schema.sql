-- 3DSKB Designs portfolio schema. Safe to run more than once.

create table if not exists site_content (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id   serial primary key,
  slug text not null unique,
  name text not null,
  sort int  not null default 0
);

create table if not exists projects (
  id          serial primary key,
  slug        text not null unique,
  title       text not null,
  category_id int references categories(id) on delete set null,
  summary     text not null default '',
  description text not null default '',
  client      text not null default '',
  year        text not null default '',
  featured    boolean not null default false,
  published   boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Images and videos live on ImageKit; only their URL and file id are stored here.
-- The first item (lowest sort) is the project's cover.
create table if not exists project_media (
  id         serial primary key,
  project_id int not null references projects(id) on delete cascade,
  kind       text not null check (kind in ('image', 'video')),
  url        text not null,
  file_id    text not null,
  width      int,
  height     int,
  alt        text not null default '',
  sort       int not null default 0
);
create index if not exists project_media_project_idx on project_media(project_id, sort);

create table if not exists messages (
  id         serial primary key,
  name       text not null,
  email      text not null,
  service    text not null default '',
  body       text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_email_idx on messages (lower(email), created_at);
create index if not exists messages_created_idx on messages (created_at);

-- Short-lived records used for rate limits (contact form, admin sign-in).
-- Keys are hashed; no raw IP addresses are stored. Rows older than a day are pruned.
create table if not exists rate_events (
  id         bigserial primary key,
  bucket     text not null,
  key        text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx on rate_events (bucket, key, created_at);
create index if not exists rate_events_created_idx on rate_events (created_at);

-- Customer accounts live in Neon Auth (neon_auth."user", same database); these
-- tables hold what the site adds. No foreign key into the Neon-managed schema:
-- reads use a left join, so a deleted account just shows up as "Deleted account".
create table if not exists customer_profiles (
  user_id        uuid primary key,
  phone          text not null default '',
  avatar_url     text not null default '',
  avatar_file_id text not null default '',
  updated_at     timestamptz not null default now()
);

-- One chat thread per customer with the designer.
create table if not exists conversations (
  id              serial primary key,
  user_id         uuid not null unique,
  last_message_at timestamptz not null default now(),
  admin_unread    int not null default 0,
  user_unread     int not null default 0
);
create index if not exists conversations_recent_idx on conversations (last_message_at desc);

create table if not exists chat_messages (
  id              bigserial primary key,
  conversation_id int not null references conversations(id) on delete cascade,
  sender          text not null check (sender in ('user', 'admin')),
  body            text not null check (length(body) between 1 and 2000),
  created_at      timestamptz not null default now()
);
create index if not exists chat_messages_thread_idx on chat_messages (conversation_id, id);
