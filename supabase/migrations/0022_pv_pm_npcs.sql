-- PV e PM dos NPCs. Aplicar depois do 0021_tipos_de_dano.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- O NPC da biblioteca guarda os máximos (nulo = não é relevante e não aparece). Cada token dele numa cena tem os
-- próprios valores atuais em npc_vitals. Fica fora de tokens porque os jogadores leem tokens inteiro, e isto só o mestre vê.

alter table public.npcs
  add column hp_max integer constraint npcs_hp_max_faixa check (hp_max between 0 and 9999),
  add column mp_max integer constraint npcs_mp_max_faixa check (mp_max between 0 and 9999);

create table public.npc_vitals (
  token_id uuid primary key references public.tokens (id) on delete cascade,
  scene_id uuid not null references public.scenes (id) on delete cascade,
  hp_max integer check (hp_max between 0 and 9999),
  hp integer check (hp between -9999 and 9999),
  hp_temp integer not null default 0 check (hp_temp between 0 and 9999),
  mp_max integer check (mp_max between 0 and 9999),
  mp integer check (mp between -9999 and 9999),
  mp_temp integer not null default 0 check (mp_temp between 0 and 9999)
);
create index npc_vitals_scene_idx on public.npc_vitals (scene_id);

alter table public.npc_vitals enable row level security;
revoke all on public.npc_vitals from anon;
grant all on public.npc_vitals to authenticated;
create policy "mestre gerencia pv e pm dos npcs" on public.npc_vitals for all to authenticated using (true) with check (true);

alter publication supabase_realtime add table public.npc_vitals;

-- Token de NPC que entra numa cena (colocado ou duplicado) começa com PV e PM cheios.
create function public.npc_vitals_do_token() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.npc_vitals (token_id, scene_id, hp_max, hp, mp_max, mp)
  select new.id, new.scene_id, n.hp_max, n.hp_max, n.mp_max, n.mp_max
  from public.npcs n
  where n.id = new.npc_id and (n.hp_max is not null or n.mp_max is not null);
  return null;
end $$;

create trigger tokens_npc_vitals after insert on public.tokens
  for each row when (new.npc_id is not null) execute function public.npc_vitals_do_token();

-- Mudar o máximo na biblioteca vale também para os tokens já colocados. Quem estava cheio (ou sem valor) continua cheio;
-- quem já perdeu pontos fica com o atual que tinha. Esvaziar o máximo tira o valor da box.
create function public.npc_vitals_do_npc() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.npc_vitals as v (token_id, scene_id, hp_max, hp, mp_max, mp)
  select t.id, t.scene_id, new.hp_max, new.hp_max, new.mp_max, new.mp_max
  from public.tokens t
  where t.npc_id = new.id
  on conflict (token_id) do update set
    hp_max = excluded.hp_max,
    hp = case when excluded.hp_max is null or v.hp is null or v.hp = v.hp_max then excluded.hp_max else v.hp end,
    hp_temp = case when excluded.hp_max is null then 0 else v.hp_temp end,
    mp_max = excluded.mp_max,
    mp = case when excluded.mp_max is null or v.mp is null or v.mp = v.mp_max then excluded.mp_max else v.mp end,
    mp_temp = case when excluded.mp_max is null then 0 else v.mp_temp end;
  return null;
end $$;

create trigger npcs_npc_vitals after update of hp_max, mp_max on public.npcs
  for each row when (old.hp_max is distinct from new.hp_max or old.mp_max is distinct from new.mp_max)
  execute function public.npc_vitals_do_npc();

notify pgrst, 'reload schema';
