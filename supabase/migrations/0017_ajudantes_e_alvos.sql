-- Ajudantes (tokens conjurados) e imagem no alvo. Aplicar depois do 0016_remove_apresentacao.sql.
--
-- 1. Uma habilidade pode pôr tokens de ajudante no mapa (Conjurar Monstro, Imagem Espelhada…).
--    O token guarda o personagem dono em dono_id: quem joga com ele e o mestre movem, mudam o tamanho e tiram.
-- 2. Uma habilidade sem área pode ter imagem e projétil: a animação toca uma vez no alvo clicado (ou em quem usa).
--
-- Só acrescenta colunas e afrouxa checagens: a versão antiga do site continua funcionando.

-- 1. Tokens de ajudante ------------------------------------------------------------------------------------

alter table public.tokens add column dono_id uuid references public.characters (id) on delete cascade;
create index tokens_dono_idx on public.tokens (dono_id) where dono_id is not null;

-- O anon passa a inserir e apagar tokens, mas só os de ajudante (policies abaixo). As colunas npc_id e
-- character_id ficam fora do GRANT: ele não cria token de personagem nem de NPC.
grant insert (id, scene_id, dono_id, label, color, image_url, x, y, size) on public.tokens to anon;
grant delete on public.tokens to anon;

create policy "jogadores conjuram ajudantes" on public.tokens for insert to anon
  with check (
    dono_id is not null and character_id is null and npc_id is null
    and size in (0.5, 1, 2, 3, 4, 6)
    and char_length(label) between 1 and 70
    and color ~ '^#[0-9a-fA-F]{6}$'
    and (image_url is null
         or (char_length(image_url) <= 500
             and (image_url like '/sprites/%' or image_url like 'https://%/storage/v1/object/public/%')))
  );

create policy "jogadores tiram ajudantes" on public.tokens for delete to anon
  using (dono_id is not null and character_id is null);

-- As colunas liberadas continuam x, y e size (0001 e 0006). 6 = Colossal (9 m).
drop policy "jogadores movem tokens de personagens" on public.tokens;
create policy "jogadores movem tokens de personagens e ajudantes" on public.tokens for update to anon
  using (character_id is not null or dono_id is not null)
  with check ((character_id is not null or dono_id is not null) and size in (0.5, 1, 2, 3, 4, 6));

-- 2. Habilidades --------------------------------------------------------------------------------------------

alter table public.habilidades
  -- Tokens que a habilidade põe no mapa: {"nome", "quantidade", "tamanho", "imagem", "cor"}.
  -- imagem: URL, "personagem" (a mesma do token de quem usa) ou nula (círculo com as iniciais).
  add column invocacao jsonb
    check (invocacao is null or (jsonb_typeof(invocacao) = 'object' and pg_column_size(invocacao) <= 2048)),
  -- Sem área, a imagem toca uma vez: 'alvo' = no ponto clicado; 'voce' = no token de quem usa, sem clique.
  add column efeito_em text not null default 'alvo' check (efeito_em in ('alvo', 'voce')),
  -- Lado da imagem no alvo, em quadrados.
  add column efeito_tamanho real not null default 2 check (efeito_tamanho between 0.5 and 40),
  drop constraint habilidades_sprite_com_area,
  drop constraint habilidades_projetil_com_area,
  -- As magias precisam de mais espaço para o resumo da regra.
  drop constraint habilidades_description_check,
  add constraint habilidades_description_check check (description is null or char_length(description) <= 1000);

notify pgrst, 'reload schema';
