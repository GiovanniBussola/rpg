-- Habilidades: combos e magias viram um conceito só. Aplicar depois do 0011_combos_sem_senha.sql.
--
-- A tabela combos é renomeada para habilidades (os combos já criados continuam, com os mesmos ids).
-- O vínculo com as magias fixas do código (spell_id) sai: tudo o que a magia tinha passa a ser campo da
-- habilidade (área, imagem da área, projétil, cor e descrição). A área no mapa (public.areas) passa a guardar
-- a URL da imagem e o modo de desenho, em vez de um id fixo do código.
--
-- Como nos combos, o banco deixa o anon ler e alterar as habilidades de qualquer personagem;
-- a interface mostra a cada jogador só as do próprio personagem.

-- 1. combos → habilidades --------------------------------------------------------------------------------

alter table public.combos rename to habilidades;
alter index public.combos_character_idx rename to habilidades_character_idx;
alter policy "mestre gerencia combos" on public.habilidades rename to "mestre gerencia habilidades";
alter policy "jogadores gerenciam combos" on public.habilidades rename to "jogadores gerenciam habilidades";

-- Sem magias fixas no código: o vínculo com elas sai (a checagem do spell_id sai junto com a coluna).
alter table public.habilidades drop constraint if exists combos_um_vinculo;
alter table public.habilidades drop column spell_id;

-- Dados são opcionais (Consagrar, por exemplo, não rola nada). A checagem de tamanho continua valendo quando há dados.
alter table public.habilidades alter column expression drop not null;

-- As constraints que ainda se chamam combos_* (chave, FK, checagens) passam a se chamar habilidades_*.
do $$
declare
  c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.habilidades'::regclass and conname like 'combos\_%'
  loop
    execute format('alter table public.habilidades rename constraint %I to %I',
                   c.conname, 'habilidades_' || substr(c.conname, 8));
  end loop;
end $$;

alter table public.habilidades
  add column description text check (description is null or char_length(description) <= 300),
  -- Cor da área e do contorno. Nula = cor do personagem.
  add column color text check (color is null or color ~ '^#[0-9a-fA-F]{6}$'),
  -- Imagem da área: URL do Storage (bucket jogadores, pasta habilidades/) ou caminho do site (/sprites/...).
  add column sprite_url text check (sprite_url is null or char_length(sprite_url) <= 500),
  -- 'quadrado' = a imagem se repete em cada casa (Bola de Fogo); 'geral' = uma imagem cobre a área (Consagrar).
  add column sprite_mode text not null default 'quadrado' check (sprite_mode in ('quadrado', 'geral')),
  -- Quadros da faixa horizontal (largura do quadro = largura da imagem ÷ quadros), em loop. 1 = imagem parada.
  add column sprite_frames int not null default 1 check (sprite_frames between 1 and 60),
  -- Projétil que voa de quem usa até a área: folha de 9 quadros no padrão da Bola de Fogo (ver docs 3.8).
  add column projectile_url text check (projectile_url is null or char_length(projectile_url) <= 500),
  add constraint habilidades_sprite_com_area check (sprite_url is null or area_kind is not null),
  add constraint habilidades_projetil_com_area check (projectile_url is null or area_kind is not null);

-- A tabela continua na publicação supabase_realtime (renomear não tira) e com os GRANTs do anon.

-- 2. Áreas no mapa: imagem por URL ---------------------------------------------------------------------------

alter table public.areas
  add column sprite_mode text not null default 'quadrado' check (sprite_mode in ('quadrado', 'geral')),
  add column sprite_frames int not null default 1 check (sprite_frames between 1 and 60);

-- Áreas antigas das magias fixas: o id vira a URL da imagem.
update public.areas set sprite = '/sprites/areas/fogo.png', sprite_frames = 5 where sprite = 'fogo';
update public.areas set sprite = '/sprites/areas/consagrar.png', sprite_mode = 'geral' where sprite = 'consagrar';

-- 3. Storage: jogadores enviam as imagens das habilidades -----------------------------------------------------
-- O bucket jogadores já aceita só PNG, JPG, WebP e GIF de até 5 MB (0006).

create policy "jogadores enviam imagens de habilidade" on storage.objects for insert to anon
  with check (bucket_id = 'jogadores' and (storage.foldername(name))[1] = 'habilidades');

-- 4. As magias que eram fixas no código viram habilidades ----------------------------------------------------
-- Donos (pedido do Giovanni): Bola de Fogo → Tuk, Consagrar → Somni (nome exato em characters.name).
-- Se um nome não existir, aquela magia não é criada (nada quebra).
-- Dados e custo ficam vazios/0: preencha pela ficha física na aba Habilidades.

insert into public.habilidades
  (character_id, name, expression, mp_cost, description, color, area_kind, area_size,
   sprite_url, sprite_mode, sprite_frames, projectile_url, sort)
select c.id, m.name, null, 0, m.description, m.color, 'esfera', m.area_size,
       m.sprite_url, m.sprite_mode, m.sprite_frames, m.projectile_url,
       coalesce((select max(h.sort) + 1 from public.habilidades h where h.character_id = c.id), 0) + m.ordem
from (values
  ('Tuk', 0, 'Bola de Fogo',
   'Esfera com 6 m de raio. Um projétil de fogo sai de você e a área fica em chamas no mapa.',
   '#f07c1a', 4, '/sprites/areas/fogo.png', 'quadrado', 5, '/sprites/projeteis/bola-de-fogo.png'),
  ('Somni', 0, 'Consagrar',
   'Esfera com 9 m de raio. A área sagrada aparece de uma vez no ponto escolhido.',
   '#f2c230', 6, '/sprites/areas/consagrar.png', 'geral', 1, null)
) as m(personagem, ordem, name, description, color, area_size, sprite_url, sprite_mode, sprite_frames, projectile_url)
join public.characters c on c.name = m.personagem
where not exists (select 1 from public.habilidades h where h.character_id = c.id and h.name = m.name);

notify pgrst, 'reload schema';
