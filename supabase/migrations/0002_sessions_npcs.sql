-- Sessões (grupos de cenas preparadas) e biblioteca de NPCs reutilizáveis.
-- Rode no SQL Editor do Supabase depois do 0001_init.sql.

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.scenes
  add column session_id uuid references public.sessions(id) on delete set null,
  add column sort int not null default 0;

create table public.npcs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  color text not null default '#8b2c2c',
  size real not null default 1,
  created_at timestamptz not null default now()
);

alter table public.tokens add column npc_id uuid references public.npcs(id) on delete set null;

-- Só o mestre vê e mexe em sessões e na biblioteca de NPCs.
alter table public.sessions enable row level security;
alter table public.npcs enable row level security;
create policy "mestre gerencia sessões" on public.sessions for all to authenticated using (true) with check (true);
create policy "mestre gerencia npcs" on public.npcs for all to authenticated using (true) with check (true);
revoke all on public.sessions from anon;
revoke all on public.npcs from anon;

alter publication supabase_realtime add table public.sessions, public.npcs;
