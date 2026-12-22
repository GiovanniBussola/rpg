-- Remove as cenas de apresentação (slides) criadas no 0008: cenas voltam a ser só de batalha.
-- Aplicar DEPOIS de publicar o site sem a funcionalidade (o site antigo grava `scenes.kind` ao criar cena).
-- Cenas que eram de apresentação continuam existindo, como cenas de batalha sem mapa.

begin;
drop policy if exists "jogadores leem o slide mostrado" on public.slides;
alter table public.scenes drop column if exists current_slide_id;
drop table if exists public.slide_notes;
drop table if exists public.slides;
alter table public.scenes drop column if exists kind;
commit;

notify pgrst, 'reload schema';
