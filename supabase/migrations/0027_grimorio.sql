-- Biblioteca de magias e grimório dos personagens (pedido do Giovanni). Aplicar depois do 0026_playlists.sql.
-- Só acrescenta: a versão antiga do site continua funcionando.
--
-- magias = a biblioteca: todos leem, só o mestre altera. Cada uma já vem pronta para usar na mesa.
-- O grimório de um personagem são as habilidades dele com circulo preenchido. Pôr uma magia no grimório COPIA a magia
-- da biblioteca para habilidades (como os NPCs nos tokens): cada um pode mudar a sua sem mexer na dos outros.

-- Mesmos campos, padrões e limites de habilidades, para toda magia da biblioteca caber no grimório.
create table public.magias (like public.habilidades including defaults including constraints);
alter table public.magias
  drop column character_id,
  drop column sort,
  add primary key (id),
  add constraint magias_nome_unico unique (name),
  add column circulo smallint not null check (circulo between 1 and 5),
  add column tipo text check (tipo in ('arcana', 'divina', 'universal')),
  add column escola text check (escola in ('abjuração', 'adivinhação', 'convocação', 'encantamento', 'evocação', 'ilusão', 'necromancia', 'transmutação')),
  -- Textos curtos do cabeçalho da magia, como no livro. Nulos = não informados.
  add column execucao text check (char_length(execucao) <= 160),
  add column alcance text check (char_length(alcance) <= 160),
  add column alvo text check (char_length(alvo) <= 160),
  add column duracao text check (char_length(duracao) <= 160),
  add column resistencia text check (char_length(resistencia) <= 160),
  -- Livro de onde veio.
  add column fonte text check (char_length(fonte) <= 80);

alter table public.magias enable row level security;
create policy "todos leem magias" on public.magias for select using (true);
create policy "mestre gerencia magias" on public.magias for all to authenticated using (true) with check (true);
revoke all on public.magias from anon;
grant select on public.magias to anon;
alter publication supabase_realtime add table public.magias;

alter table public.habilidades
  -- Círculo da magia. Nulo = não é magia (fica em Outras habilidades).
  add column circulo smallint check (circulo between 1 and 5),
  -- De qual magia da biblioteca veio. Apagar a da biblioteca não tira a do grimório.
  -- Não ponha índice nem unique nesta coluna: com o OrioleDB 1.10 (motor do nosso Supabase), alterar uma coluna indexada
  -- de uma linha grande derruba o banco. Quem impede a magia repetida no grimório é a interface.
  add column magia_id uuid references public.magias (id) on delete set null;

-- As magias que Tuk e Somni já têm entram na biblioteca e passam a ser o grimório deles. O Soco fofo, do Po, não é magia.
insert into public.magias
  (name, resumo, description, expression, danos, mp_cost, color, area_kind, area_size, sprite_url, sprite_mode, sprite_frames,
   projectile_url, efeito_em, efeito_tamanho, aura, invocacao, melhorias, circulo, tipo)
select case h.name when 'Colera de Azgher' then 'Cólera de Azgher' else h.name end,
       h.resumo, h.description, h.expression, h.danos,
       case when h.name = 'Consagrar' then 1 else h.mp_cost end,
       h.color, h.area_kind, h.area_size, h.sprite_url, h.sprite_mode, h.sprite_frames,
       h.projectile_url, h.efeito_em, h.efeito_tamanho, h.aura, h.invocacao, h.melhorias,
       case when c.name = 'Tuk' then h.sort / 100 when h.name = 'Consagrar' then 1 else 4 end,
       case when c.name = 'Somni' or h.name in ('Mente Divina', 'Engenho de Mana') then 'divina' end
from public.habilidades h
join public.characters c on c.id = h.character_id
where (c.name = 'Tuk' and h.sort between 100 and 599) or (c.name = 'Somni' and h.name in ('Consagrar', 'Colera de Azgher'))
on conflict (name) do nothing;

update public.habilidades h
set circulo = m.circulo, magia_id = m.id
from public.magias m, public.characters c
where c.id = h.character_id
  and c.name in ('Tuk', 'Somni')
  and m.name = case h.name when 'Colera de Azgher' then 'Cólera de Azgher' else h.name end;

notify pgrst, 'reload schema';
