-- Imagens livres nas cenas de batalha. Aplicar depois do 0008_apresentacao.sql.
--
-- O mestre envia uma imagem do computador e ela aparece no mapa para todos, em tempo real.
-- Não tem regra nenhuma (sem ficha, PV, iniciativa nem grid): é só informativa.
-- Posição e tamanho ficam em pixels do mapa (x, y = canto superior esquerdo).
-- Só o mestre (authenticated) coloca, move, redimensiona e apaga; jogadores (anon) só leem.
-- O arquivo vai para o bucket 'assets' (pasta 'imagens'), que já é do mestre (0001_init.sql).

create table public.scene_images (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes(id) on delete cascade,
  url text not null,
  x real not null default 0,
  y real not null default 0,
  width real not null check (width > 0),
  height real not null check (height > 0),
  created_at timestamptz not null default now()
);

create index scene_images_scene_idx on public.scene_images (scene_id);

alter table public.scene_images enable row level security;

create policy "todos leem imagens da cena" on public.scene_images for select using (true);
create policy "mestre gerencia imagens da cena" on public.scene_images for all to authenticated using (true) with check (true);
revoke insert, update, delete on public.scene_images from anon;

alter publication supabase_realtime add table public.scene_images;

notify pgrst, 'reload schema';
