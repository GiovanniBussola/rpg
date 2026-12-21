-- Combos dos personagens: nome, expressão de dados (ex.: 4d8+15), custo em PM e, opcionalmente,
-- uma magia ou uma área de efeito vinculada. Não depende do 0008 nem do 0009 (pode ser aplicado antes deles).
--
-- Privacidade: os combos de um personagem são só dele. Como jogadores não têm login (qualquer um escolhe
-- qualquer personagem na tela inicial), cada personagem ganha uma SENHA DOS COMBOS, criada pelo próprio
-- jogador na primeira vez. O papel anon não lê nem altera as tabelas: tudo passa pelas funções abaixo,
-- que conferem a senha. O mestre (authenticated) vê e altera tudo direto nas tabelas e pode apagar a senha
-- de um personagem (os combos ficam; o jogador cria uma senha nova).
--
-- Contra chute de senha: depois de 5 senhas erradas seguidas, o personagem fica 5 minutos sem aceitar senha.
-- As funções devolvem jsonb {ok, erro} em vez de lançar erro, para a contagem de tentativas não ser desfeita.

create extension if not exists pgcrypto with schema extensions;

create table public.combo_senhas (
  character_id uuid primary key references public.characters(id) on delete cascade,
  senha_hash text not null,
  tentativas int not null default 0,
  bloqueado_ate timestamptz,
  created_at timestamptz not null default now()
);

create table public.combos (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  expression text not null check (char_length(expression) between 1 and 80),
  mp_cost int not null default 0 check (mp_cost between 0 and 999),
  -- Magia vinculada: id de SPELLS em src/lib/spells.ts (ex.: 'bola-de-fogo').
  spell_id text check (spell_id is null or char_length(spell_id) <= 40),
  -- Área vinculada: forma e tamanho em quadrados de 1,5 m (mesma regra de public.areas).
  area_kind text check (area_kind in ('esfera', 'cone', 'linha', 'quadrado')),
  area_size int check (area_size between 1 and 100),
  sort int not null default 0,
  created_at timestamptz not null default now(),
  constraint combos_um_vinculo check (spell_id is null or area_kind is null),
  constraint combos_area_completa check ((area_kind is null) = (area_size is null))
);
create index combos_character_idx on public.combos (character_id, sort, created_at);

alter table public.combo_senhas enable row level security;
alter table public.combos enable row level security;

create policy "mestre gerencia senhas dos combos" on public.combo_senhas for all to authenticated using (true) with check (true);
create policy "mestre gerencia combos" on public.combos for all to authenticated using (true) with check (true);
revoke all on public.combo_senhas from anon;
revoke all on public.combos from anon;

-- Funções -------------------------------------------------------------------------------------------

-- Confere a senha e atualiza a contagem de erros. Uso interno (o anon não executa).
create function public._combos_confere(p_personagem uuid, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  s public.combo_senhas;
begin
  select * into s from public.combo_senhas where character_id = p_personagem for update;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'sem_senha');
  end if;
  if s.bloqueado_ate is not null and s.bloqueado_ate > now() then
    return jsonb_build_object('ok', false, 'erro', 'bloqueado', 'ate', s.bloqueado_ate);
  end if;
  if p_senha is null or crypt(p_senha, s.senha_hash) <> s.senha_hash then
    update public.combo_senhas
      set tentativas = case when s.tentativas + 1 >= 5 then 0 else s.tentativas + 1 end,
          bloqueado_ate = case when s.tentativas + 1 >= 5 then now() + interval '5 minutes' else null end
      where character_id = p_personagem;
    return jsonb_build_object('ok', false, 'erro', 'senha_incorreta');
  end if;
  if s.tentativas <> 0 or s.bloqueado_ate is not null then
    update public.combo_senhas set tentativas = 0, bloqueado_ate = null where character_id = p_personagem;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- O personagem já tem senha dos combos?
create function public.combos_tem_senha(p_personagem uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.combo_senhas where character_id = p_personagem);
$$;

-- Cria a senha (só se o personagem ainda não tiver uma).
create function public.combos_criar_senha(p_personagem uuid, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_senha is null or char_length(p_senha) < 4 or char_length(p_senha) > 72 then
    return jsonb_build_object('ok', false, 'erro', 'senha_curta');
  end if;
  if not exists (select 1 from public.characters where id = p_personagem) then
    return jsonb_build_object('ok', false, 'erro', 'personagem');
  end if;
  insert into public.combo_senhas (character_id, senha_hash)
    values (p_personagem, crypt(p_senha, gen_salt('bf')))
    on conflict (character_id) do nothing;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'ja_tem_senha');
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Troca a senha (precisa da atual).
create function public.combos_trocar_senha(p_personagem uuid, p_senha text, p_nova text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r jsonb := public._combos_confere(p_personagem, p_senha);
begin
  if not (r->>'ok')::boolean then return r; end if;
  if p_nova is null or char_length(p_nova) < 4 or char_length(p_nova) > 72 then
    return jsonb_build_object('ok', false, 'erro', 'senha_curta');
  end if;
  update public.combo_senhas set senha_hash = crypt(p_nova, gen_salt('bf')) where character_id = p_personagem;
  return jsonb_build_object('ok', true);
end $$;

-- Lista os combos do personagem.
create function public.combos_listar(p_personagem uuid, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r jsonb := public._combos_confere(p_personagem, p_senha);
begin
  if not (r->>'ok')::boolean then return r; end if;
  return jsonb_build_object('ok', true, 'combos', coalesce((
    select jsonb_agg(to_jsonb(c) order by c.sort, c.created_at)
    from public.combos c where c.character_id = p_personagem
  ), '[]'::jsonb));
end $$;

-- Cria (sem id) ou altera (com id) um combo do personagem.
create function public.combos_salvar(p_personagem uuid, p_senha text, p_combo jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r jsonb := public._combos_confere(p_personagem, p_senha);
  v_id uuid := nullif(p_combo->>'id', '')::uuid;
  v_area_size int := nullif(p_combo->>'area_size', '')::int;
begin
  if not (r->>'ok')::boolean then return r; end if;
  if v_id is null then
    if (select count(*) from public.combos where character_id = p_personagem) >= 200 then
      return jsonb_build_object('ok', false, 'erro', 'limite');
    end if;
    insert into public.combos (character_id, name, expression, mp_cost, spell_id, area_kind, area_size, sort)
    values (
      p_personagem, btrim(p_combo->>'name'), p_combo->>'expression', coalesce((p_combo->>'mp_cost')::int, 0),
      nullif(p_combo->>'spell_id', ''), nullif(p_combo->>'area_kind', ''), v_area_size,
      coalesce((select max(sort) + 1 from public.combos where character_id = p_personagem), 0)
    )
    returning id into v_id;
  else
    update public.combos set
      name = btrim(p_combo->>'name'),
      expression = p_combo->>'expression',
      mp_cost = coalesce((p_combo->>'mp_cost')::int, 0),
      spell_id = nullif(p_combo->>'spell_id', ''),
      area_kind = nullif(p_combo->>'area_kind', ''),
      area_size = v_area_size
    where id = v_id and character_id = p_personagem;
    if not found then
      return jsonb_build_object('ok', false, 'erro', 'nao_encontrado');
    end if;
  end if;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Apaga um combo do personagem.
create function public.combos_apagar(p_personagem uuid, p_senha text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r jsonb := public._combos_confere(p_personagem, p_senha);
begin
  if not (r->>'ok')::boolean then return r; end if;
  delete from public.combos where id = p_id and character_id = p_personagem;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public._combos_confere(uuid, text) from public, anon, authenticated;
revoke execute on function public.combos_tem_senha(uuid) from public;
revoke execute on function public.combos_criar_senha(uuid, text) from public;
revoke execute on function public.combos_trocar_senha(uuid, text, text) from public;
revoke execute on function public.combos_listar(uuid, text) from public;
revoke execute on function public.combos_salvar(uuid, text, jsonb) from public;
revoke execute on function public.combos_apagar(uuid, text, uuid) from public;
grant execute on function public.combos_tem_senha(uuid) to anon, authenticated;
grant execute on function public.combos_criar_senha(uuid, text) to anon, authenticated;
grant execute on function public.combos_trocar_senha(uuid, text, text) to anon, authenticated;
grant execute on function public.combos_listar(uuid, text) to anon, authenticated;
grant execute on function public.combos_salvar(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.combos_apagar(uuid, text, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
