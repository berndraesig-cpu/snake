-- Run this migration in Supabase SQL Editor, or with the Supabase CLI.
create table if not exists public.highscores (
  name text not null check (char_length(trim(name)) between 1 and 20),
  punkte integer not null check (punkte >= 0),
  erstellt_am timestamptz not null default now()
);

alter table public.highscores enable row level security;

grant select, insert on table public.highscores to anon, authenticated;
revoke update, delete on table public.highscores from anon, authenticated;

drop policy if exists "Anyone can read highscores" on public.highscores;
create policy "Anyone can read highscores"
on public.highscores
for select
to anon, authenticated
using (true);

drop policy if exists "Anyone can submit highscores" on public.highscores;
create policy "Anyone can submit highscores"
on public.highscores
for insert
to anon, authenticated
with check (true);

-- Intentionally no UPDATE or DELETE policies. With RLS on and no matching grants,
-- those operations are denied.
