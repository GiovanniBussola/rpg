-- Poder de magia de um personagem (pedido do Giovanni, para o Tuk). Aplicar depois do 0022_pv_pm_npcs.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.

alter table public.characters
  -- {"meio_pm": true, "dano": 13, "dados": 1}: gasta metade dos PM; soma no dano; dados de dano a mais.
  -- Nulo = o personagem não tem esse poder, e a aba Habilidades não mostra o quadro.
  add column poder_magia jsonb constraint characters_poder_magia_formato
    check (poder_magia is null or (jsonb_typeof(poder_magia) = 'object' and pg_column_size(poder_magia) <= 500));

-- A policy "jogadores alteram o personagem" (0006) já cobre qualquer coluna liberada aqui.
grant update (poder_magia) on public.characters to anon;

update public.characters set poder_magia = '{"meio_pm": true, "dano": 13, "dados": 1}' where name = 'Tuk';

notify pgrst, 'reload schema';
