-- Ficha mínima dos personagens, usada para rolar testes de atributo e perícia.
-- Aplicar depois do 0003_areas.sql.
--
-- Guarda os valores TOTAIS informados pelo mestre (ex.: {"atributos":{"sab":6},"pericias":{"fortitude":15},
-- "oficios":[{"nome":"Ferreiro","valor":8}]}). Nada é calculado no banco.
-- Só o mestre altera: o anon continua com UPDATE apenas em (hp, mp), concedido no 0001.

alter table public.characters add column sheet jsonb not null default '{}'::jsonb;
