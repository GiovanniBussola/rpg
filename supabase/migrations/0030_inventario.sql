-- Inventário e Tibares (pedido do Giovanni). Aplicar depois do 0029_parceiros.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- Um inventário por personagem e um geral, do grupo. Nas duas tabelas, character_id nulo = o geral.
-- Jogadores não têm login: como na ficha, o banco deixa mexer em qualquer um, e a interface mostra só o próprio e o geral.

create table public.itens (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Sem índice de propósito: o item muda de dono, e o OrioleDB tem um defeito em update de coluna indexada.
  character_id uuid references public.characters (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 200),
  -- Nula = item sem quantidade. 0 = acabou.
  quantidade integer check (quantidade between 0 and 99999),
  -- Preço de uma unidade, em T$. O between também barra NaN.
  valor numeric(10, 2) check (valor between 0 and 99999999)
);

-- A linha nasce na primeira vez que alguém recebe T$; sem linha = T$ 0.
create table public.bolsas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  character_id uuid unique nulls not distinct references public.characters (id) on delete cascade,
  tibares numeric(10, 2) not null default 0 check (tibares between 0 and 99999999)
);

-- Somam no banco, e não na tela, para duas pessoas mexendo juntas no inventário geral não apagarem a conta uma da outra.
create function public.mexer_tibares(dono uuid, quanto numeric) returns numeric
language plpgsql security definer set search_path = '' as $$
declare
  novo numeric;
begin
  insert into public.bolsas (character_id) values (dono) on conflict (character_id) do nothing;
  update public.bolsas set tibares = tibares + quanto
  where character_id is not distinct from dono and tibares + quanto >= 0
  returning tibares into novo;
  if novo is null then
    raise exception 'Não há T$ suficientes.';
  end if;
  return novo;
end $$;

create function public.mexer_quantidade(item uuid, quanto integer) returns integer
language sql set search_path = '' as $$
  update public.itens set quantidade = greatest(0, quantidade + quanto) where id = item returning quantidade;
$$;

revoke execute on function public.mexer_tibares(uuid, numeric), public.mexer_quantidade(uuid, integer) from public;
grant execute on function public.mexer_tibares(uuid, numeric), public.mexer_quantidade(uuid, integer) to anon, authenticated;

alter table public.itens enable row level security;
alter table public.bolsas enable row level security;

revoke all on public.itens, public.bolsas from anon;
grant select, insert, update, delete on public.itens to anon;
grant select on public.bolsas to anon;
grant all on public.itens, public.bolsas to authenticated;

create policy "jogadores mexem nos itens" on public.itens for all to anon using (true) with check (true);
create policy "mestre mexe nos itens" on public.itens for all to authenticated using (true) with check (true);
-- Os T$ do jogador só mudam por mexer_tibares.
create policy "todos leem os tibares" on public.bolsas for select to anon using (true);
create policy "mestre mexe nos tibares" on public.bolsas for all to authenticated using (true) with check (true);

alter publication supabase_realtime add table public.itens, public.bolsas;

notify pgrst, 'reload schema';
