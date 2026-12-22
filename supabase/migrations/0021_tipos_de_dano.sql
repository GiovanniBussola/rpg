-- Tipo de dano nas habilidades e nas rolagens (Lança Ígnea = 4d6 de perfuração + 4d6 de fogo).
-- Aplicar depois do 0020_auras.sql. Só acrescenta: a versão antiga do site continua funcionando.

alter table public.habilidades
  -- [{"dados": "4d6", "tipo": "perfuração"}, …]. A coluna expression continua com todos os dados juntos (4d6+4d6);
  -- se as duas não baterem, vale a expression, sem tipo.
  add column danos jsonb check (danos is null or (jsonb_typeof(danos) = 'array' and pg_column_size(danos) <= 2000));

alter table public.rolls
  -- Total de cada tipo: [{"tipo": "fogo", "total": 14}, …]. Nulo = rolagem sem tipo.
  add column danos jsonb check (danos is null or (jsonb_typeof(danos) = 'array' and pg_column_size(danos) <= 2000));

-- Magias do Tuk com um tipo só. As melhorias que somam dados sem dizer o tipo seguem o da magia.
update public.habilidades h
set danos = jsonb_build_array(jsonb_build_object('dados', h.expression, 'tipo', t.tipo))
from public.characters c, (values
  ('Explosão de Chamas', 'fogo'),
  ('Adaga Mental', 'psíquico'),
  ('Bola de Fogo', 'fogo'),
  ('Raio Polar', 'frio'),
  ('Mata-Dragão', 'essência'),
  ('Toque da Morte', 'trevas')
) as t (nome, tipo)
where c.id = h.character_id and c.name = 'Tuk' and h.name = t.nome and h.expression is not null;

-- Lança Ígnea de Aleph: dois tipos. O +2d6 da melhoria se divide entre os dois.
update public.habilidades h
set danos = '[{"dados": "4d6", "tipo": "perfuração"}, {"dados": "4d6", "tipo": "fogo"}]',
    melhorias = (
      select jsonb_agg(
        case when m.item ->> 'nome' = '+2d6 de dano' and m.item ->> 'dados' = '2d6'
          then m.item || '{"dados": "1d6+1d6", "danos": [{"dados": "1d6", "tipo": "perfuração"}, {"dados": "1d6", "tipo": "fogo"}]}'
          else m.item end order by m.ordem)
      from jsonb_array_elements(h.melhorias) with ordinality as m (item, ordem))
from public.characters c
where c.id = h.character_id and c.name = 'Tuk' and h.name = 'Lança Ígnea de Aleph' and h.expression = '4d6+4d6'
  and jsonb_array_length(h.melhorias) > 0;

notify pgrst, 'reload schema';
