-- Biblioteca de músicas e playlists. Aplicar depois do 0025_turnos.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- A tabela tracks passa a ser a biblioteca. Cada playlist aponta para músicas dela, na ordem que o mestre quiser;
-- a mesma música pode estar em várias playlists. Só o mestre lê e altera: os jogadores só precisam das faixas.

create table public.playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.playlist_tracks (
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  track_id uuid not null references public.tracks (id) on delete cascade,
  sort int not null default 0,
  primary key (playlist_id, track_id)
);
create index playlist_tracks_track_id on public.playlist_tracks (track_id);

alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;
revoke all on public.playlists, public.playlist_tracks from anon;
grant all on public.playlists, public.playlist_tracks to authenticated;
create policy "mestre gerencia playlists" on public.playlists for all to authenticated using (true) with check (true);
create policy "mestre gerencia faixas das playlists" on public.playlist_tracks for all to authenticated using (true) with check (true);

-- De onde vem a próxima música: a playlist escolhida ou, se nulo, a biblioteca inteira.
alter table public.music_state add column playlist_id uuid references public.playlists (id) on delete set null;

-- Já passou pelo compactador (ou já era pequena). Falso = o site oferece comprimir.
alter table public.tracks add column compressed boolean not null default false;

alter publication supabase_realtime add table public.playlists, public.playlist_tracks;

-- A lista que existia vira a primeira playlist, na mesma ordem, e continua sendo a que toca.
with nova as (
  insert into public.playlists (name) select 'Geral' where exists (select 1 from public.tracks) returning id
), itens as (
  insert into public.playlist_tracks (playlist_id, track_id, sort)
  select nova.id, t.id, row_number() over (order by t.sort, t.created_at) - 1 from nova, public.tracks t
)
update public.music_state set playlist_id = nova.id from nova where music_state.id = 1;

notify pgrst, 'reload schema';
