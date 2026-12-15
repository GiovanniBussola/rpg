-- PV e PM dos personagens: máximos na ficha e valores atuais editados na aba Mesa.
-- Aplicar depois do 0006_jogadores_editam.sql.
--
-- As colunas hp, hp_max, mp e mp_max já existiam desde o 0001, com valores de exemplo (10 e 5) que nunca
-- foram usados na tela. Aqui elas passam a aceitar nulo ("ainda não preenchido") e os valores de exemplo
-- são apagados, para nenhum personagem aparecer com um PV que o jogador não informou.
-- Nada é calculado no banco: o máximo é o que está na ficha física, e o atual é o que o jogador digita.

alter table public.characters
  alter column hp drop not null, alter column hp drop default,
  alter column hp_max drop not null, alter column hp_max drop default,
  alter column mp drop not null, alter column mp drop default,
  alter column mp_max drop not null, alter column mp_max drop default;

update public.characters set hp = null, hp_max = null, mp = null, mp_max = null;

-- Limites só para barrar valores absurdos. PV atual pode ficar negativo (o personagem cai abaixo de 0 em T20).
alter table public.characters
  add constraint characters_hp_max_faixa check (hp_max is null or hp_max between 0 and 9999),
  add constraint characters_mp_max_faixa check (mp_max is null or mp_max between 0 and 9999),
  add constraint characters_hp_faixa check (hp is null or hp between -9999 and 9999),
  add constraint characters_mp_faixa check (mp is null or mp between -9999 and 9999);

-- Jogadores já alteram hp e mp (0001); passam a alterar também os máximos, como o resto da ficha.
-- A policy "jogadores alteram o personagem" (0006) já cobre qualquer coluna liberada aqui.
grant update (hp_max, mp_max) on public.characters to anon;
