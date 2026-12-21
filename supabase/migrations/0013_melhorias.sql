-- Melhorias das habilidades. Aplicar depois do 0012_habilidades.sql.
--
-- Uma melhoria é um acréscimo opcional escolhido na hora de usar a habilidade: custa PM a mais e pode somar
-- dados (ex.: Bola de Fogo, +2 PM: +2d6 de dano). Algumas podem ser escolhidas mais de uma vez.
-- Ficam numa lista dentro da própria habilidade, no formato
--   [{"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true}]
-- (dados pode ser vazio). A interface confere o formato; o banco só garante que é uma lista pequena.

alter table public.habilidades
  add column melhorias jsonb not null default '[]'::jsonb
    check (jsonb_typeof(melhorias) = 'array' and jsonb_array_length(melhorias) <= 20 and pg_column_size(melhorias) <= 8192);

notify pgrst, 'reload schema';
