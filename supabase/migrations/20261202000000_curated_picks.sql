-- Server-side cache for 3 Things: one row per (prompt version, date, interest set).
-- Only the Edge Function (service role) reads or writes it; no client access.
create table if not exists public.curated_picks (
  key text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.curated_picks enable row level security;
-- No policies: with RLS on and no policies, anon and authenticated roles get no access.
-- Defense in depth: also remove table privileges from client roles.
revoke all on table public.curated_picks from anon, authenticated;

create index if not exists curated_picks_created_at on public.curated_picks (created_at);
