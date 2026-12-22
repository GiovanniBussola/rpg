-- Resumo das habilidades (pedido do Giovanni). Aplicar depois do 0018_magias_tuk.sql.
--
-- Frase curta mostrada na lista da aba Habilidades. A descrição completa continua em description, a um clique.
-- As habilidades sem resumo mostram o começo da descrição.

alter table public.habilidades
  add column resumo text check (resumo is null or char_length(resumo) <= 140);

-- Magias do Tuk (0018).
update public.habilidades h
set resumo = r.resumo
from public.characters c, (values
  ('Conjurar Monstro', 'Cria um monstro de energia que luta às suas ordens.'),
  ('Explosão de Chamas', 'Leque de chamas: 2d6 de fogo em cone de 6 m.'),
  ('Imagem Espelhada', 'Três cópias ilusórias suas dão +6 na Defesa.'),
  ('Adaga Mental', 'Causa 2d6 psíquico e atordoa o alvo por 1 rodada.'),
  ('Compreensão', 'Entenda qualquer texto ou criatura e ouça pensamentos.'),
  ('Queda Suave', 'Reação: o alvo cai devagar e não sofre dano da queda.'),
  ('Raio do Enfraquecimento', 'Raio que deixa o alvo fatigado, ou vulnerável se resistir.'),
  ('Amedrontar', 'Deixa um animal ou humanoide apavorado e depois abalado.'),
  ('Emular Magia', 'Lance uma magia que você acabou de ver outra pessoa lançar.'),
  ('Alterar Tamanho', 'Aumenta ou diminui um objeto ou, com melhoria, uma criatura.'),
  ('Campo de Força', 'Película protetora que dá 30 PV temporários.'),
  ('Metamorfose', 'Assuma a forma de outra criatura até o fim da cena.'),
  ('Refúgio', 'Domo de 6 m de raio que protege e esconde o grupo por 1 dia.'),
  ('Dissipar Magia', 'Encerra magias ativas numa criatura, num objeto ou numa área.'),
  ('Conjurar Mortos-Vivos', 'Conjura seis esqueletos que atacam às suas ordens.'),
  ('Velocidade', 'O alvo ganha uma ação padrão ou de movimento extra por turno.'),
  ('Mente Divina', 'O alvo recebe +2 em Inteligência, Sabedoria ou Carisma.'),
  ('Salto Dimensional', 'Teletransporte curto, mesmo sem ver o destino.'),
  ('Bola de Fogo', 'Explosão que causa 6d6 de fogo numa esfera de 6 m de raio.'),
  ('Lança Ígnea de Aleph', 'Projétil de magma: 4d6 de perfuração, 4d6 de fogo e alvo em chamas.'),
  ('Teletransporte', 'Leva até 5 criaturas a um lugar a até 1.000 km.'),
  ('Voo', 'Você voa 12 m até o fim da cena.'),
  ('Assassino Fantasmagórico', 'Um espectro dos medos da vítima a persegue e pode derrubá-la.'),
  ('Raio Polar', 'Causa 10d8 de frio e prende o alvo num bloco de gelo.'),
  ('Libertação', 'Nada impede nem reduz o deslocamento do alvo.'),
  ('Controlar a Gravidade', 'Aumenta, inverte ou reduz a gravidade num cubo de 12 m.'),
  ('Desejo', 'Altera a realidade: dissipa, transporta, refaz um teste ou mais.'),
  ('Palavra Primordial', 'Uma palavra que atordoa, cega ou mata uma criatura.'),
  ('Controlar o Tempo', 'Congele o tempo, salte para o futuro ou desfaça a última rodada.'),
  ('Mata-Dragão', 'Leva 2 rodadas e causa 20d12 de essência num cone de 30 m.'),
  ('Toque da Morte', 'Causa 10d8+10 de trevas e pode derrubar alvos já feridos.'),
  ('Engenho de Mana', 'Disco que anula magias inimigas e guarda os PM delas.'),
  ('Sombra Assassina', 'A sombra do alvo repete contra ele cada ação hostil que ele fizer.'),
  ('Invulnerabilidade', 'Imunidade a condições mentais ou físicas até o fim da cena.')
) as r(name, resumo)
where c.id = h.character_id and c.name = 'Tuk' and h.name = r.name and h.resumo is null;

notify pgrst, 'reload schema';
