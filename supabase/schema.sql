-- Family Fridge App schema
-- Run this once in the Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).

create extension if not exists "pgcrypto";

create table if not exists family_members (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#64748b',
  created_at timestamptz not null default now()
);

create table if not exists receipts (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  uploaded_by uuid references family_members(id) on delete set null,
  uploaded_at timestamptz not null default now(),
  status text not null default 'processing' check (status in ('processing', 'done', 'error')),
  raw_response jsonb
);

create table if not exists fridge_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quantity text,
  added_by uuid references family_members(id) on delete set null,
  added_at timestamptz not null default now(),
  source text not null default 'manual' check (source in ('manual', 'receipt', 'scan')),
  receipt_id uuid references receipts(id) on delete set null
);

create table if not exists shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quantity text,
  requested_by uuid references family_members(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'bought')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);

create index if not exists fridge_items_added_at_idx on fridge_items (added_at desc);
create index if not exists shopping_list_items_status_idx on shopping_list_items (status);

-- Row Level Security: enabled with NO policies. This app has no browser-facing
-- Supabase key at all -- every read/write goes through Next.js Server Actions
-- using the service_role key, which bypasses RLS entirely. Leaving RLS on with
-- zero policies means that if the anon/public key were ever accidentally
-- exposed, it would grant access to nothing.
alter table family_members enable row level security;
alter table receipts enable row level security;
alter table fridge_items enable row level security;
alter table shopping_list_items enable row level security;

-- Seed your 4 family members here (edit the names, then run this file).
-- Safe to re-run: ON CONFLICT skips names that already exist.
insert into family_members (name, color) values
  ('Mom', '#ec4899'),
  ('Dad', '#3b82f6'),
  ('Bridget', '#22c55e'),
  ('Sean', '#f59e0b')
on conflict (name) do nothing;
