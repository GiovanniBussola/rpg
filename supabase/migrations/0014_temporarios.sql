-- PV e PM temporários. Aplicar depois do 0013_melhorias.sql.
--
-- São pontos a mais que não contam para o máximo da ficha (ex.: 100 de PV e mais 50 temporários).
-- Quando o personagem perde PV ou gasta PM, a perda sai primeiro dos temporários (a interface faz a conta).
-- 0 = nenhum. Jogadores e mestre editam na aba Mesa.

alter table public.characters
  add column hp_temp integer not null default 0 constraint characters_hp_temp_faixa check (hp_temp between 0 and 9999),
  add column mp_temp integer not null default 0 constraint characters_mp_temp_faixa check (mp_temp between 0 and 9999);

-- A policy "jogadores alteram o personagem" (0006) já cobre qualquer coluna liberada aqui.
grant update (hp_temp, mp_temp) on public.characters to anon;

notify pgrst, 'reload schema';
