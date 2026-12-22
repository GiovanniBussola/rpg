-- Auras: marca que sobe de quem está sob uma magia de cena ou sustentada (Velocidade, Voo…) até alguém remover.
-- Aplicar depois do 0019_resumo.sql. Só acrescenta: a versão antiga do site continua funcionando.

-- 1. Auras nos tokens -----------------------------------------------------------------------------------------

create table public.auras (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes (id) on delete cascade,
  token_id uuid not null references public.tokens (id) on delete cascade,
  -- Personagem que lançou. Pode encerrar o efeito em qualquer alvo.
  character_id uuid not null references public.characters (id) on delete cascade,
  -- Nome da habilidade, copiado: mudar ou apagar a habilidade não mexe nas auras que já estão no mapa.
  nome text not null check (char_length(nome) between 1 and 60),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  -- Lançar de novo no mesmo alvo não acumula.
  unique (token_id, nome)
);
create index auras_scene_idx on public.auras (scene_id);

alter table public.auras enable row level security;
revoke all on public.auras from anon;
grant select, insert, delete on public.auras to anon;
grant all on public.auras to authenticated;
create policy "todos leem auras" on public.auras for select using (true);
create policy "mestre gerencia auras" on public.auras for all to authenticated using (true) with check (true);
-- Como nas áreas: o banco deixa qualquer jogador remover; a interface limita às que ele lançou ou que estão nele.
create policy "jogadores colocam auras" on public.auras for insert to anon with check (true);
create policy "jogadores removem auras" on public.auras for delete to anon using (true);

alter publication supabase_realtime add table public.auras;

-- 2. Habilidades ------------------------------------------------------------------------------------------------

alter table public.habilidades
  -- Sem área: quem é afetado fica com uma aura na cor da habilidade.
  add column aura boolean not null default false,
  drop constraint habilidades_efeito_em_check,
  -- 'varios' = marca cada alvo no mapa e lança em todos de uma vez.
  add constraint habilidades_efeito_em_check check (efeito_em in ('alvo', 'voce', 'varios'));

-- 3. Magias do Tuk que duram a cena ou são sustentadas e afetam criaturas ----------------------------------------
-- (as que põem ajudantes ou área já têm algo no mapa que fica até ser tirado)

update public.habilidades h set aura = true
from public.characters c
where c.id = h.character_id and c.name = 'Tuk' and h.name in (
  'Compreensão', 'Raio do Enfraquecimento', 'Amedrontar', 'Emular Magia', 'Campo de Força', 'Metamorfose', 'Velocidade',
  'Mente Divina', 'Voo', 'Libertação', 'Sombra Assassina', 'Invulnerabilidade');

update public.habilidades h set efeito_em = 'voce'
from public.characters c
where c.id = h.character_id and c.name = 'Tuk' and h.name in ('Voo', 'Emular Magia');

-- Melhorias que mudam o alvo ou a duração. Junta os campos novos nas melhorias que já existem, pelo nome.
with mudancas (habilidade, melhoria, campos) as (values
  ('Compreensão', 'Criaturas escolhidas', '{"alvo": "varios"}'::jsonb),
  ('Compreensão', 'Todos os idiomas', '{"alvo": "voce"}'),
  ('Raio do Enfraquecimento', 'Exausto, várias criaturas', '{"alvo": "varios"}'),
  ('Amedrontar', 'Todos no alcance', '{"alvo": "varios"}'),
  ('Alterar Tamanho', 'Aumentar criatura', '{"aura": true}'),
  ('Alterar Tamanho', 'Diminuir criatura', '{"aura": true}'),
  ('Campo de Força', 'Reação', '{"aura": false}'),
  ('Campo de Força', 'Esfera imóvel', '{"alvo": "alvo"}'),
  ('Campo de Força', 'Esfera flutuante', '{"alvo": "alvo"}'),
  ('Metamorfose', 'Outra criatura', '{"alvo": "alvo"}'),
  ('Metamorfose', 'Forma inofensiva', '{"alvo": "alvo"}'),
  ('Velocidade', 'Criaturas escolhidas', '{"alvo": "varios"}'),
  ('Velocidade', 'Mente acelerada', '{"alvo": "voce"}'),
  ('Mente Divina', 'Criaturas escolhidas', '{"alvo": "varios"}'),
  ('Voo', 'Outra criatura', '{"alvo": "alvo"}'),
  ('Voo', 'Até 10 criaturas', '{"alvo": "varios"}'),
  ('Libertação', 'Até 5 criaturas', '{"alvo": "varios"}'),
  ('Sombra Assassina', 'Criaturas escolhidas', '{"alvo": "varios", "descricao": "Clique em cada alvo: surge uma sombra ao lado de cada um."}'),
  ('Invulnerabilidade', 'Outra criatura', '{"alvo": "alvo"}')
)
update public.habilidades h
set melhorias = (
  select jsonb_agg(m.item || coalesce(x.campos, '{}'::jsonb) order by m.ordem)
  from jsonb_array_elements(h.melhorias) with ordinality as m(item, ordem)
  left join mudancas x on x.habilidade = h.name and x.melhoria = m.item ->> 'nome')
from public.characters c
where c.id = h.character_id and c.name = 'Tuk' and h.name in (select habilidade from mudancas) and jsonb_array_length(h.melhorias) > 0;

notify pgrst, 'reload schema';
