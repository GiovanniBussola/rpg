-- Cenas de apresentação (slides). Aplicar depois do 0007_pv_pm.sql.
--
-- Cada cena passa a ter um tipo: 'batalha' (mapa, grid e tokens, como antes) ou 'apresentacao' (slides).
-- As cenas que já existem ficam como batalha.
--
-- Os jogadores leem SÓ o slide que está sendo mostrado na cena ativa, para não verem os próximos antes da hora.
-- As anotações do mestre ficam numa tabela à parte, que os jogadores não leem.

alter table public.scenes
  add column kind text not null default 'batalha' check (kind in ('batalha', 'apresentacao'));

create table public.slides (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes(id) on delete cascade,
  sort int not null default 0,
  title text not null default '',
  body text not null default '',
  image_url text,
  -- 'cheio': imagem ocupa o slide e o texto fica por cima; 'lado': imagem à esquerda e texto à direita;
  -- 'imagem': só a imagem inteira, sem texto.
  layout text not null default 'cheio' check (layout in ('cheio', 'lado', 'imagem')),
  bg_color text not null default '#111216',
  created_at timestamptz not null default now()
);
create index slides_scene_idx on public.slides (scene_id, sort);

-- Slide que os jogadores veem nesta cena (nulo = tela de espera).
alter table public.scenes
  add column current_slide_id uuid references public.slides(id) on delete set null;

create table public.slide_notes (
  slide_id uuid primary key references public.slides(id) on delete cascade,
  notes text not null default ''
);

alter table public.slides enable row level security;
alter table public.slide_notes enable row level security;

create policy "mestre gerencia slides" on public.slides for all to authenticated using (true) with check (true);
create policy "jogadores leem o slide mostrado" on public.slides for select to anon using (
  exists (select 1 from public.scenes s where s.id = slides.scene_id and s.is_active and s.current_slide_id = slides.id)
);
revoke insert, update, delete on public.slides from anon;

create policy "mestre gerencia anotações" on public.slide_notes for all to authenticated using (true) with check (true);
revoke all on public.slide_notes from anon;

alter publication supabase_realtime add table public.slides;

notify pgrst, 'reload schema';
