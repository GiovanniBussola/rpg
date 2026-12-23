-- Melhoria "Magia Acelerada" (+4 PM, sem outro efeito) em todas as magias cadastradas. Aplicar depois do 0023_poder_de_magia.sql.
-- Magias = tudo do Tuk e, do Somni, Consagrar e Colera de Azgher. O Soco fofo, do Po, não é magia. Quem já tem não ganha outra.

update public.habilidades h
set melhorias = h.melhorias || '[{"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}]'::jsonb
from public.characters c
where c.id = h.character_id
  and (c.name = 'Tuk' or (c.name = 'Somni' and h.name in ('Consagrar', 'Colera de Azgher')))
  and not exists (select 1 from jsonb_array_elements(h.melhorias) m where m ->> 'nome' = 'Magia Acelerada');
