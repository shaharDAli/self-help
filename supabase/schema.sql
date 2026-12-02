-- Run this once in your Supabase project's SQL Editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run).
--
-- Stores the whole app state (topics, tasks, rules) as one JSON blob per
-- signed-in user, mirroring the shape already used in localStorage. Keeps
-- the schema trivial since this app has exactly one reader/writer per user.

create table if not exists public.app_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  topics jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_data enable row level security;

create policy "Users can read their own data"
  on public.app_data for select
  using (auth.uid() = user_id);

create policy "Users can insert their own data"
  on public.app_data for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own data"
  on public.app_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
