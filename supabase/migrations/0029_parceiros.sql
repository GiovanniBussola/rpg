-- Parceiros e montarias (pedido do Giovanni). Aplicar depois do 0028_magias_dos_livros.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- parceiros = o catálogo, que SÓ o mestre lê. Os textos dele não estão neste arquivo nem no código, porque o repositório
-- e o site são abertos: foram gravados direto no banco (ver docs/DOCUMENTACAO.md, 3.4.1).
-- personagem_parceiros = o que está acoplado às fichas. Acoplar COPIA do catálogo só até o nível do parceiro, para os
-- jogadores lerem o que têm sem lerem o resto.

create table public.parceiros (
  id text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  nome text not null check (char_length(nome) between 1 and 80),
  categoria text not null check (categoria in ('tipo', 'especial', 'montaria', 'familiar', 'mascote', 'capanga', 'mercenario', 'engenhomato')),
  -- Tipo de parceiro que ele conta como (guardião, perseguidor…). Nulo = nenhum.
  tipo text check (char_length(tipo) <= 40),
  -- Montarias.
  tamanho text check (char_length(tamanho) <= 40),
  -- {"sempre": texto} ou um texto por nível: {"iniciante", "veterano", "mestre"}. Vazio = só para o mestre ler, não acopla.
  efeitos jsonb not null check (jsonb_typeof(efeitos) = 'object'),
  -- Níveis em que pode ser acoplado. Vazio = não tem nível.
  niveis text[] not null default '{}' check (niveis <@ array['iniciante', 'veterano', 'mestre']),
  nota text check (char_length(nota) <= 400),
  -- Nunca é copiada para a ficha.
  nota_mestre text check (char_length(nota_mestre) <= 400),
  livro text not null check (char_length(livro) <= 60),
  pagina integer not null check (pagina > 0)
);

create table public.personagem_parceiros (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  character_id uuid not null references public.characters (id) on delete cascade,
  -- Apagar do catálogo não tira da ficha.
  parceiro_id text references public.parceiros (id) on delete set null,
  nivel text check (nivel in ('iniciante', 'veterano', 'mestre')),
  -- Nome próprio e anotações do mestre, visíveis para o jogador.
  apelido text check (char_length(apelido) <= 60),
  anotacao text check (char_length(anotacao) <= 300),
  -- De onde veio, na criação (ex.: "Companheiro Animal").
  motivo text check (char_length(motivo) <= 80),
  -- Copiados do catálogo pelo gatilho.
  nome text not null,
  categoria text not null,
  tipo text,
  tamanho text,
  efeitos jsonb not null,
  nota text,
  livro text not null,
  pagina integer not null
);

-- A cópia é feita aqui, e não na tela, para os níveis acima do atual nunca chegarem a quem lê a ficha.
create function public.copiar_parceiro() returns trigger
language plpgsql set search_path = '' as $$
declare
  p public.parceiros;
  ate integer;
begin
  -- Saiu do catálogo: fica como está.
  if new.parceiro_id is null and tg_op = 'UPDATE' then
    return new;
  end if;
  select * into p from public.parceiros where id = new.parceiro_id;
  if not found then
    raise exception 'Parceiro não encontrado no catálogo.';
  end if;
  if p.efeitos = '{}'::jsonb then
    raise exception '% não pode ser acoplado.', p.nome;
  end if;
  if cardinality(p.niveis) = 0 then
    new.nivel := null;
  elsif new.nivel is null or not new.nivel = any (p.niveis) then
    raise exception 'Escolha um nível de % (%).', p.nome, array_to_string(p.niveis, ', ');
  end if;
  ate := array_position(array['sempre', 'iniciante', 'veterano', 'mestre'], coalesce(new.nivel, 'sempre'));
  select jsonb_object_agg(e.key, e.value) into new.efeitos
  from jsonb_each(p.efeitos) e
  where array_position(array['sempre', 'iniciante', 'veterano', 'mestre'], e.key) <= ate;
  new.nome := p.nome;
  new.categoria := p.categoria;
  new.tipo := p.tipo;
  new.tamanho := p.tamanho;
  new.nota := p.nota;
  new.livro := p.livro;
  new.pagina := p.pagina;
  return new;
end $$;

create trigger copiar_parceiro before insert or update of parceiro_id, nivel on public.personagem_parceiros
  for each row execute function public.copiar_parceiro();

alter table public.parceiros enable row level security;
alter table public.personagem_parceiros enable row level security;

-- O catálogo não tem policy nem grant para anon.
revoke all on public.parceiros from anon;
grant all on public.parceiros to authenticated;
create policy "mestre gerencia o catálogo" on public.parceiros for all to authenticated using (true) with check (true);

revoke all on public.personagem_parceiros from anon;
grant select on public.personagem_parceiros to anon;
grant all on public.personagem_parceiros to authenticated;
create policy "todos leem os acoplados" on public.personagem_parceiros for select to anon using (true);
create policy "mestre gerencia os acoplados" on public.personagem_parceiros for all to authenticated using (true) with check (true);

-- Só os acoplados mudam ao vivo.
alter publication supabase_realtime add table public.personagem_parceiros;

notify pgrst, 'reload schema';
