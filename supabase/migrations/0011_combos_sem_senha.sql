-- Combos sem senha. Aplicar depois do 0010_combos.sql.
--
-- A senha era proteção demais: o objetivo é só um jogador não ver os combos do outro na tela.
-- Como no resto da mesa (ver 0006), o banco deixa qualquer jogador ler e alterar os combos de qualquer
-- personagem; a separação "só os meus" é feita na interface. Os combos já criados continuam.

drop function public.combos_tem_senha(uuid);
drop function public.combos_criar_senha(uuid, text);
drop function public.combos_trocar_senha(uuid, text, text);
drop function public.combos_listar(uuid, text);
drop function public.combos_salvar(uuid, text, jsonb);
drop function public.combos_apagar(uuid, text, uuid);
drop function public._combos_confere(uuid, text);
drop table public.combo_senhas;

grant select, insert, update, delete on public.combos to anon;
create policy "jogadores gerenciam combos" on public.combos for all to anon using (true) with check (true);

alter publication supabase_realtime add table public.combos;

notify pgrst, 'reload schema';
