-- Sistema de música sincronizada. Aplicar depois do 0014_temporarios.sql.
--
-- O mestre envia arquivos de áudio (bucket 'musicas'), monta uma playlist (tabela tracks) e controla
-- o que toca (tabela music_state, uma linha só). Cada navegador baixa os arquivos para o próprio
-- computador e toca a cópia local, acompanhando o relógio do servidor (função server_now).
-- Nada disso é ligado a cena: a música é geral.
-- Jogadores (anon) só leem; só o mestre (authenticated) envia, altera e apaga.

-- Storage: bucket público, só o mestre grava ----------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'musicas', 'musicas', true, 52428800,
  array['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/mp4', 'audio/x-m4a']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "mestre envia musicas" on storage.objects for insert to authenticated
  with check (bucket_id = 'musicas');
create policy "mestre altera musicas" on storage.objects for update to authenticated
  using (bucket_id = 'musicas');
create policy "mestre apaga musicas" on storage.objects for delete to authenticated
  using (bucket_id = 'musicas');

-- Faixas (a playlist) ----------------------------------------------------------

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  path text not null,                         -- caminho no bucket 'musicas'
  duration real not null default 0 check (duration >= 0),  -- segundos, medida no navegador do mestre
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.tracks enable row level security;

create policy "todos leem faixas" on public.tracks for select using (true);
create policy "mestre gerencia faixas" on public.tracks for all to authenticated using (true) with check (true);
revoke insert, update, delete on public.tracks from anon;

-- Estado do player (linha única) ----------------------------------------------
-- Posição esperada, tocando: position + (agora_do_servidor - started_at). Pausado ou parado: position.

create table public.music_state (
  id int primary key default 1 check (id = 1),
  track_id uuid references public.tracks(id) on delete set null,
  status text not null default 'stopped' check (status in ('playing', 'paused', 'stopped')),
  position real not null default 0 check (position >= 0),
  started_at timestamptz,
  repeat_mode text not null default 'playlist' check (repeat_mode in ('playlist', 'faixa', 'nenhum')),
  shuffle boolean not null default false,
  crossfade real not null default 3 check (crossfade >= 0 and crossfade <= 10),
  updated_at timestamptz not null default now()
);

insert into public.music_state (id) values (1) on conflict (id) do nothing;

alter table public.music_state enable row level security;

create policy "todos leem estado da musica" on public.music_state for select using (true);
create policy "mestre altera estado da musica" on public.music_state for update to authenticated using (true) with check (true);
revoke insert, update, delete on public.music_state from anon;

-- Relógio do servidor, para cada navegador descobrir a diferença do próprio relógio ----

create or replace function public.server_now()
returns timestamptz
language sql
volatile
as $$ select clock_timestamp() $$;

grant execute on function public.server_now() to anon, authenticated;

alter publication supabase_realtime add table public.tracks, public.music_state;

notify pgrst, 'reload schema';
