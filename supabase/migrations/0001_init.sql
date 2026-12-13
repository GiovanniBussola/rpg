-- Mesa virtual Tormenta20: schema inicial.
-- Rode este arquivo inteiro no SQL Editor do Supabase (ou via `supabase db push`).
--
-- Modelo de acesso:
--   * anon (jogadores, sem login): lê tudo que não é escondido, altera só PV/PM,
--     move tokens de personagens e cria rolagens públicas.
--   * authenticated (o mestre, único usuário): acesso total.
--   Desative novos cadastros em Authentication > Sign In / Providers
--   ("Allow new users to sign up" desligado) para que ninguém mais vire mestre.

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#e5484d',
  image_url text,
  hp int not null default 10,
  hp_max int not null default 10,
  mp int not null default 5,
  mp_max int not null default 5,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.scenes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  map_url text,
  grid_size real not null default 70,
  grid_offset_x real not null default 0,
  grid_offset_y real not null default 0,
  grid_color text not null default '#000000',
  grid_opacity real not null default 0.4,
  grid_visible boolean not null default true,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.tokens (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes(id) on delete cascade,
  character_id uuid references public.characters(id) on delete cascade,
  label text,
  color text not null default '#8b8d98',
  image_url text,
  x real not null default 0,
  y real not null default 0,
  size real not null default 1,
  created_at timestamptz not null default now()
);
create index tokens_scene_idx on public.tokens(scene_id);

create table public.rolls (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  author text not null,
  character_id uuid references public.characters(id) on delete set null,
  expression text not null,
  label text,
  total int not null,
  detail text not null,
  nat text check (nat in ('crit', 'fumble')),
  is_hidden boolean not null default false
);
create index rolls_created_idx on public.rolls(created_at desc);

-- RLS ---------------------------------------------------------------------

alter table public.characters enable row level security;
alter table public.scenes enable row level security;
alter table public.tokens enable row level security;
alter table public.rolls enable row level security;

-- characters
create policy "todos leem personagens" on public.characters for select using (true);
create policy "mestre gerencia personagens" on public.characters for all to authenticated using (true) with check (true);
create policy "jogadores alteram PV/PM" on public.characters for update to anon using (true) with check (true);
revoke insert, update, delete on public.characters from anon;
grant update (hp, mp) on public.characters to anon;

-- scenes
create policy "todos leem cenas" on public.scenes for select using (true);
create policy "mestre gerencia cenas" on public.scenes for all to authenticated using (true) with check (true);
revoke insert, update, delete on public.scenes from anon;

-- tokens
create policy "todos leem tokens" on public.tokens for select using (true);
create policy "mestre gerencia tokens" on public.tokens for all to authenticated using (true) with check (true);
create policy "jogadores movem tokens de personagens" on public.tokens for update to anon
  using (character_id is not null) with check (character_id is not null);
revoke insert, update, delete on public.tokens from anon;
grant update (x, y) on public.tokens to anon;

-- rolls
create policy "jogadores leem rolagens públicas" on public.rolls for select to anon using (not is_hidden);
create policy "jogadores rolam em público" on public.rolls for insert to anon with check (not is_hidden);
create policy "mestre gerencia rolagens" on public.rolls for all to authenticated using (true) with check (true);
revoke update, delete on public.rolls from anon;

-- Troca a cena ativa numa única operação.
create function public.set_active_scene(scene uuid) returns void
language sql as $$
  update public.scenes set is_active = (id = scene) where is_active or id = scene;
$$;
revoke execute on function public.set_active_scene(uuid) from public, anon;
grant execute on function public.set_active_scene(uuid) to authenticated;

-- Storage: imagens de mapas e tokens --------------------------------------

insert into storage.buckets (id, name, public) values ('assets', 'assets', true)
on conflict (id) do nothing;

create policy "mestre envia imagens" on storage.objects for insert to authenticated
  with check (bucket_id = 'assets');
create policy "mestre altera imagens" on storage.objects for update to authenticated
  using (bucket_id = 'assets');
create policy "mestre apaga imagens" on storage.objects for delete to authenticated
  using (bucket_id = 'assets');

-- Realtime ----------------------------------------------------------------

alter publication supabase_realtime add table public.characters, public.scenes, public.tokens, public.rolls;
