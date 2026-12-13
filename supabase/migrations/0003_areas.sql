-- Áreas de efeito (esfera, cone, linha, quadrado) colocadas no mapa.
-- Rode no SQL Editor do Supabase depois do 0002_sessions_npcs.sql.
--
-- A área é guardada em coordenadas do grid (colunas/linhas), não em pixels,
-- para continuar alinhada se o mestre ajustar o tamanho ou o deslocamento do grid.

create table public.areas (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes(id) on delete cascade,
  kind text not null check (kind in ('esfera', 'cone', 'linha', 'quadrado')),
  size int not null check (size between 1 and 100),  -- em quadrados de 1,5 m
  gx int not null,                                    -- coluna (célula ou interseção, depende da forma)
  gy int not null,                                    -- linha
  dir real not null default 0,                        -- cone: 0 a 7 (de 45 em 45 graus); linha: ângulo em radianos
  color text not null default '#c8102e',
  author text not null,
  character_id uuid references public.characters(id) on delete set null,
  created_at timestamptz not null default now()
);

create index areas_scene_idx on public.areas (scene_id);

alter table public.areas enable row level security;

create policy "todos leem áreas" on public.areas for select using (true);
create policy "mestre gerencia áreas" on public.areas for all to authenticated using (true) with check (true);
-- Jogadores não têm identidade no banco: podem criar e apagar áreas.
-- A regra "jogador só apaga as próprias" é feita na interface, como no movimento de tokens.
create policy "jogadores colocam áreas" on public.areas for insert to anon with check (true);
create policy "jogadores apagam áreas" on public.areas for delete to anon using (true);
revoke update on public.areas from anon;

alter publication supabase_realtime add table public.areas;
