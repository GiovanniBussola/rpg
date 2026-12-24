-- Todas as magias de Tormenta20 na biblioteca (pedido do Giovanni). Aplicar depois do 0027, que cria public.magias.
--
-- 213 magias novas, tiradas dos livros Tormenta20 (Edição Jogo do Ano), Heróis de Arton e Deuses de Arton. Com as 36 que o
-- 0027 trouxe dos personagens, a biblioteca fica com 249. Os textos são resumos escritos para o site, não os dos livros.
-- Não mexe nas habilidades dos personagens. Pode rodar de novo: magia que já existe não é trocada.
-- Imagens: ver public/sprites/CREDITOS.md.
--
-- Não atualize a coluna name nem crie índices aqui: ver o aviso sobre o OrioleDB no 0027.

begin;

-- 1. Magias novas.
insert into public.magias
  (name, resumo, description, expression, danos, mp_cost, color, area_kind, area_size, sprite_url, sprite_mode, sprite_frames, projectile_url, efeito_em, efeito_tamanho, aura, invocacao, melhorias, circulo, tipo, escola, execucao, alcance, alvo, duracao, resistencia, fonte)
select m.name, m.resumo, m.description, m.expression, nullif(m.danos, 'null'::jsonb), m.mp_cost, m.color, m.area_kind, m.area_size, m.sprite_url, m.sprite_mode, m.sprite_frames, m.projectile_url, m.efeito_em, m.efeito_tamanho, m.aura, nullif(m.invocacao, 'null'::jsonb), m.melhorias, m.circulo, m.tipo, m.escola, m.execucao, m.alcance, m.alvo, m.duracao, m.resistencia, m.fonte
from jsonb_to_recordset($magias$[
  {"name": "Abençoar Alimentos", "resumo": "Purifica comida ou bebida, que ainda dá 5 PV ou 1 PM temporário.", "description": "1º círculo. Padrão, alcance curto, alimento para 1 criatura, cena.\nTorna próprio para consumo um alimento sujo, estragado ou envenenado. Quem o consumir até o fim da cena recebe 5 PV temporários ou 1 PM temporário, além do que o alimento já daria. Bônus de alimentação valem um por dia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/chama-sagrada.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "curto", "alvo": "alimento para 1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Só purificar", "custo": 0, "dados": "", "repetivel": false, "descricao": "O alimento deixa de fazer mal, mas não dá bônus.", "truque": true},
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Água benta", "custo": 1, "dados": "", "repetivel": false, "descricao": "Permanente: transforma 1 frasco de água em água benta. Componente: pó de prata (T$ 5)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Acalmar Animal", "resumo": "Um animal passa a ver você com bons olhos.", "description": "1º círculo. Padrão, alcance curto, 1 animal, cena. Vontade anula.\nO animal fica prestativo, mas não obedece a você. Você recebe +10 em Adestramento e Diplomacia com ele. Se for hostil ou estiver em combate, ele tem +5 no teste. Uma ação hostil sua ou de aliados encerra a magia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-pata.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 animal", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Alcance médio", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Monstro ou espírito simples", "custo": 1, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 monstro ou espírito com Inteligência –5 ou –4."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Monstro ou espírito", "custo": 5, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 monstro ou espírito qualquer. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Alarme", "resumo": "Barreira invisível que avisa quando alguém entra na área.", "description": "1º círculo. Padrão, alcance curto, esfera com 9 m de raio, 1 dia.\nDetecta quem tocar ou entrar na área, menos as criaturas que você liberar ao lançar. O aviso é telepático (só para você, acorda e vale até 1 km) ou sonoro (ouvido em alcance longo).", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/magias/selo.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "esfera com 9 m de raio", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Área em você", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance pessoal: a área acompanha você."},
    {"nome": "Sentir adivinhação", "custo": 5, "dados": "", "repetivel": false, "descricao": "Percebe magias de adivinhação usadas na área. Vencendo um teste oposto de Misticismo, vislumbra o rosto e a localização aproximada de quem as usou."},
    {"nome": "Paralisar o intruso", "custo": 9, "dados": "", "repetivel": false, "descricao": "Pode descarregar a magia num intruso: Vontade ou fica paralisado por 1d4 rodadas. Por um dia, você e os escolhidos têm +10 em Sobrevivência para rastreá-lo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Arma Espiritual", "resumo": "A arma do seu deus flutua ao seu lado e revida ataques com 2d6.", "description": "1º círculo. Padrão, pessoal, cena.\nUma vez por rodada, quando sofre um ataque corpo a corpo, você usa uma reação e a arma causa 2d6 no atacante, sem teste, do tipo de dano dela. Acaba se você morrer.", "expression": "2d6", "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espada-alada.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 na Defesa", "custo": 1, "dados": "", "repetivel": false, "descricao": "A arma também protege você."},
    {"nome": "Mais +1 na Defesa", "custo": 2, "dados": "", "repetivel": true, "descricao": "Aumenta o bônus da melhoria anterior."},
    {"nome": "Atacar", "custo": 2, "dados": "", "repetivel": false, "descricao": "Sustentada: uma vez por rodada, com uma ação livre, acerta um alvo adjacente. Nesse caso, não revida até seu próximo turno. Requer 2º círculo."},
    {"nome": "Dano de essência", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Duas armas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Revida ou ataca duas vezes por rodada. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Arma Mágica", "resumo": "A arma recebe +1 no ataque e no dano.", "description": "1º círculo. Padrão, toque, 1 arma empunhada, cena.\nA arma empunhada conta como mágica e dá +1 em ataque e dano (bônus de encanto). Se for sua, você pode atacar com o atributo-chave das suas magias.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 arma empunhada", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mais +1 de bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "+1d6 elemental", "custo": 2, "dados": "", "repetivel": false, "descricao": "A arma causa +1d6 de ácido, eletricidade, fogo ou frio."},
    {"nome": "+2d6 elemental", "custo": 3, "dados": "", "repetivel": false, "descricao": "O dano extra da melhoria anterior passa a +2d6 (some as duas)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Arma de Jade", "resumo": "Arma mágica: +1 em ataque e dano, o dobro contra espíritos.", "description": "1º círculo. Padrão, toque, 1 arma, cena.\nSacar e guardar são ações livres. Conta como bônus de encanto.", "expression": null, "danos": null, "mp_cost": 1, "color": "#5fc98a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espada-alada.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 arma", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "+1d4 elétrico", "custo": 1, "dados": "1d4", "repetivel": false, "descricao": "Somado ao dano da arma.", "danos": [{"dados": "1d4", "tipo": "eletricidade"}]},
    {"nome": "Mais +1 em ataque e dano", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "+2d4 elétrico", "custo": 2, "dados": "1d4", "repetivel": false, "descricao": "Soma-se à melhoria elétrica, no total de 2d4. Só devotos de Lin-Wu.", "danos": [{"dados": "1d4", "tipo": "eletricidade"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Armadura Arcana", "resumo": "Película invisível que dá +5 na Defesa.", "description": "1º círculo. Padrão, pessoal, cena.\nO bônus soma com outras magias, mas não com armadura.", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Escudo de reação", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, ao sofrer um ataque, +5 na Defesa contra ele. Soma com o efeito normal desta magia e com armadura.", "aura": false},
    {"nome": "+1 na Defesa", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Um dia", "custo": 2, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Armadura Elemental", "resumo": "Quem acertar você corpo a corpo sofre 2d6 de energia.", "description": "1º círculo. Padrão, pessoal, cena.\nEscolha ácido, eletricidade, fogo ou frio ao lançar. Vale para atacantes adjacentes.", "expression": "2d6", "danos": null, "mp_cost": 1, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/energia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Limite de dados: seu círculo máximo. Requer 3º círculo."},
    {"nome": "Essência", "custo": 3, "dados": "", "repetivel": false, "descricao": "A energia passa a ser essência. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Armamento da Natureza", "resumo": "Arma primitiva ou natural causa mais dano e conta como mágica.", "description": "1º círculo. Padrão, toque, 1 arma (veja texto), cena.\nVale para arma sem custo (bordão, clava, funda, tacape), arma natural ou ataque desarmado. O dano aumenta um passo e você pode trocar o tipo entre corte, impacto e perfuração.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-planta.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 arma (veja texto)", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 no ataque", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Ação de movimento", "custo": 2, "dados": "", "repetivel": false, "descricao": "A execução passa a ação de movimento."},
    {"nome": "Mais +1 no ataque", "custo": 3, "dados": "", "repetivel": true},
    {"nome": "Mais um passo de dano", "custo": 5, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Arsenal de Allihanna", "resumo": "Cria uma arma de madeira mágica com +1 em ataque e dano.", "description": "1º círculo. Padrão, pessoal, arma criada em sua mão, cena.\nVocê escolhe a arma, mas não uma complexa, como besta ou arma de fogo. Conta como primitiva e como bônus de encanto; se for de disparo, produz munição. Só funciona com você.", "expression": null, "danos": null, "mp_cost": 1, "color": "#5fae4a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/planta.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "arma criada em sua mão", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Mais +1", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Espinhos", "custo": 2, "dados": "1d6", "repetivel": false, "descricao": "A arma causa +1d6, e o alvo fica sangrando."},
    {"nome": "Planta armeira", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez disso, uma planta tocada gera uma arma simples de madeira Tollon e couro batido reforçado, que você já veste. Só devotos de Allihanna ou dahllan. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Assobio Perigoso", "resumo": "Conjura criaturas hostis que atacam qualquer um, até você.", "description": "1º círculo. Padrão, pessoal, grupo de criaturas conjuradas, especial.\nSão um encontro de ND igual ao seu nível, preparado pelo mestre. Surgem em alcance curto, agem logo depois de você e lutam até a morte ou por 1 minuto. Não deixam corpos nem tesouro. Serve para treinar ou distrair. Componente: miniaturas de metal (T$ 25 por nível).", "expression": null, "danos": null, "mp_cost": 1, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/conjuracao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": {"nome": "Criatura", "quantidade": 3, "tamanho": 1, "imagem": "/sprites/ajudantes/monstro.webp", "cor": null}, "circulo": 1, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "grupo de criaturas conjuradas", "duracao": "especial", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aviso", "resumo": "Manda um alerta, uma mensagem ou sua localização pela mente.", "description": "1º círculo. Ação de movimento, alcance longo, 1 criatura.\nNão exige ver o alvo. Escolha:\nAlerta: +5 na próxima Iniciativa e em Percepção até o fim da próxima cena.\nMensagem: até 25 palavras, num idioma em comum.\nLocalização: ele sabe onde você está agora.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/palavra.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "adivinhação", "execucao": "movimento", "alcance": "longo", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Alcance ×10", "custo": 1, "dados": "", "repetivel": true, "descricao": "90 m vira 900 m, depois 9 km e assim por diante."},
    {"nome": "Resposta", "custo": 1, "dados": "", "repetivel": false, "descricao": "O alvo responde à mensagem com até 25 palavras, até o fim do próximo turno dele."},
    {"nome": "Localização contínua", "custo": 2, "dados": "", "repetivel": false, "descricao": "Dura a cena e acompanha você."},
    {"nome": "+1 alvo", "custo": 3, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Bofetada de Nimb", "resumo": "Um tapa mágico humilhante: desprevenido e vulnerável.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide. Vontade parcial.\nNão causa dano. Quem falha fica desprevenido e vulnerável por 1 rodada; quem passa, só vulnerável.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Vulnerável pela cena", "custo": 1, "dados": "", "repetivel": false, "descricao": "Para quem falhar."},
    {"nome": "Qualquer criatura", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Tapinhas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, remove abalado, alquebrado, apavorado ou frustrado. Requer 2º círculo."},
    {"nome": "Desprevenido por 1d4+1 rodadas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Para quem falhar."},
    {"nome": "Alvos escolhidos", "custo": 5, "dados": "", "repetivel": false, "descricao": "Só devotos de Nimb.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Bênção", "resumo": "Aliados recebem +1 em ataque e dano.", "description": "1º círculo. Padrão, alcance curto, aliados, cena.\nVale para seus aliados no alcance. Anula Perdição.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/bencao.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "aliados", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Preservar cadáver", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, por 1 semana um cadáver não apodrece nem vira morto-vivo.", "aura": false, "alvo": "alvo"},
    {"nome": "Mais +1 nos bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Caminhos da Natureza", "resumo": "Aliados andam +3 m e ignoram terreno difícil natural.", "description": "1º círculo. Padrão, alcance curto, criaturas escolhidas, 1 dia.\nEspíritos da natureza abrem o caminho das criaturas escolhidas em terrenos naturais.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/folhas.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "criaturas escolhidas", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Orientar-se", "custo": 0, "dados": "", "repetivel": false, "descricao": "Só você: +5 em Sobrevivência para se orientar.", "truque": true},
    {"nome": "Sem rastros", "custo": 1, "dados": "", "repetivel": false, "descricao": "A CD para rastrear os alvos em terreno natural aumenta em 10."},
    {"nome": "+3 m de deslocamento", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Comando", "resumo": "Uma ordem que um humanoide precisa cumprir no turno dele.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide, 1 rodada. Vontade anula.\nO alvo precisa ouvir, mas não entender. Escolha:\nFuja: gasta o turno se afastando de você.\nLargue: solta o que segura até o próximo turno dele.\nPare: fica pasmo, uma vez por cena.\nSenta: senta ou pousa e não levanta até o próximo turno dele.\nVenha: gasta o turno se aproximando.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/palavra.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "1 rodada", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Qualquer criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 criatura."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Concentração de Combate", "resumo": "Role dois dados nos ataques e fique com o melhor.", "description": "1º círculo. Ação livre, pessoal, 1 rodada.\nVocê prevê os movimentos do inimigo e vale para os ataques desta rodada.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "adivinhação", "execucao": "livre", "alcance": "pessoal", "alvo": "você", "duracao": "1 rodada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Até o fim da cena", "custo": 2, "dados": "", "repetivel": false, "descricao": "Padrão, cena. Requer 2º círculo.", "aura": true},
    {"nome": "Defesa concentrada", "custo": 5, "dados": "", "repetivel": false, "descricao": "Inimigos que atacam você rolam dois dados e usam o pior. Requer 3º círculo."},
    {"nome": "Criaturas escolhidas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Padrão, alcance curto, cena. Requer 4º círculo.", "alvo": "varios", "aura": true},
    {"nome": "Sexto sentido", "custo": 14, "dados": "", "repetivel": false, "descricao": "Padrão, 1 dia. Você não fica surpreendido nem desprevenido e tem +10 na Defesa e em Reflexos. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar Plantas", "resumo": "A vegetação enreda quem está na área.", "description": "1º círculo. Padrão, alcance curto, quadrado com 9 m de lado, cena. Reflexos anula.\nSó onde há vegetação. Quem falha fica enredado (ação padrão e Acrobacia ou Atletismo para sair). A área vira terreno difícil, e as plantas tentam enredar de novo no início dos seus turnos.", "expression": null, "danos": null, "mp_cost": 1, "color": "#3fa34d", "area_kind": "quadrado", "area_size": 6, "sprite_url": "/sprites/magias/vinhas.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "curto", "alvo": "quadrado com 9 m de lado", "duracao": "cena", "resistencia": "Reflexos anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Animar uma planta", "custo": 0, "dados": "", "repetivel": false, "descricao": "1 planta se move como você quiser, sem causar dano.", "truque": true, "area": null},
    {"nome": "Podar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, as plantas encolhem: some o terreno difícil e a camuflagem. Encerra o uso normal da magia."},
    {"nome": "Imobilizar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falha também fica imóvel."},
    {"nome": "Falar com plantas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, só você: conversa com plantas, que começam prestativas, e pode usar Diplomacia.", "area": null},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Criar Elementos", "resumo": "Cria um pouco de água, ar, fogo ou terra.", "description": "1º círculo. Padrão, alcance curto, elemento escolhido.\nO elemento é real, não mágico, e pode ter forma simples de gelo, terra ou pedra. Escolha:\nÁgua: enche um odre ou faz um cubo Minúsculo de gelo.\nAr: vento fraco em 1,5 m que limpa gases, ou névoa por 1 rodada.\nFogo: chama que ilumina como tocha, na sua mão ou num quadrado; quem estiver lá sofre 1d6 de fogo e testa Reflexos ou fica em chamas.\nTerra: cubo Minúsculo de terra, argila ou pedra.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/evocacao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "elemento escolhido", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Fogo no quadrado", "custo": 0, "dados": "1d6", "repetivel": false, "descricao": "Rola o dano da chama.", "danos": [{"dados": "1d6", "tipo": "fogo"}]},
    {"nome": "Mais quantidade", "custo": 1, "dados": "", "repetivel": true, "descricao": "Um tamanho a mais de água ou terra, ou +1 quadrado de ar ou fogo."},
    {"nome": "Arremessar", "custo": 1, "dados": "2d4", "repetivel": false, "descricao": "Água ou terra: 2d4 de impacto em 1 alvo, Reflexos reduz à metade. O dano sobe um passo por tamanho acima de Minúsculo.", "danos": [{"dados": "2d4", "tipo": "impacto"}]},
    {"nome": "+1d6 de fogo", "custo": 1, "dados": "1d6", "repetivel": true, "descricao": "No dano inicial de cada chama.", "danos": [{"dados": "1d6", "tipo": "fogo"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Criar Ilusão", "resumo": "Cria uma imagem ou um som falso, sem cheiro nem textura.", "description": "1º círculo. Padrão, alcance médio, ilusão que se estende a até 4 cubos de 1,5 m, cena. Vontade desacredita.\nOcupa até 4 cubos de 1,5 m. Só imagens ou sons simples, no volume de uma voz por cubo. Tudo a atravessa sem dano, mas ela pode esconder perigos. Acaba se você sair do alcance.", "expression": null, "danos": null, "mp_cost": 1, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/ilusao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "médio", "alvo": "ilusão que se estende a até 4 cubos de 1,5 m", "duracao": "cena", "resistencia": "Vontade desacredita", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Ilusão em movimento", "custo": 1, "dados": "", "repetivel": false, "descricao": "Sustentada: com uma ação livre por rodada, move a imagem ou altera o som."},
    {"nome": "+1 cubo de 1,5 m", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Imagem e som juntos", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Sons complexos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Música ou diálogo, no volume de até cinco pessoas por cubo."},
    {"nome": "Cheiro e temperatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Percebidos até o dobro do tamanho da ilusão."},
    {"nome": "Barulho de multidão", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, longo, esfera de 30 m: conjurar ali é condição ruim e ouvir fica 10 mais difícil. Requer 2º círculo.", "area": {"kind": "esfera", "size": 20, "sprite_mode": "geral"}},
    {"nome": "Toque", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem não sabe que é ilusão só a atravessa passando em Vontade. Requer 2º círculo."},
    {"nome": "Mudar à vontade", "custo": 5, "dados": "", "repetivel": false, "descricao": "Sustentada: uma ação livre modifica a ilusão. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Curar Ferimentos", "resumo": "Seu toque cura 2d8+2 PV.", "description": "1º círculo. Padrão, toque, 1 criatura.\nVocê canaliza luz na criatura tocada. Anula Infligir Ferimentos.", "expression": "2d8+2", "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/cura.webp", "sprite_mode": "quadrado", "sprite_frames": 24, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Ferir morto-vivo", "custo": 0, "dados": "1d8", "repetivel": false, "descricao": "1 morto-vivo sofre 1d8 de luz (Vontade reduz à metade).", "truque": true, "dados_base": "", "danos": [{"dados": "1d8", "tipo": "luz"}]},
    {"nome": "+1d8+1 de cura", "custo": 1, "dados": "1d8+1", "repetivel": true},
    {"nome": "Tirar cansaço", "custo": 2, "dados": "", "repetivel": false, "descricao": "Também remove uma condição de cansaço."},
    {"nome": "Alcance curto", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Descobrir Fraqueza", "resumo": "Identifique uma criatura com +10 em Misticismo.", "description": "1º círculo. Ação de movimento, alcance curto, 1 criatura. Vontade evita.\nVale para qualquer tipo de criatura, como parte da magia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-mira.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "adivinhação", "execucao": "movimento", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade evita", "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "+5 no teste", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Furar a redução", "custo": 1, "dados": "", "repetivel": false, "descricao": "Seu próximo dano contra ela na cena ignora 10 de redução. Requer 2º círculo."},
    {"nome": "Vantagem", "custo": 2, "dados": "", "repetivel": false, "descricao": "+2 em testes contra ela até o fim da cena. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Despedaçar", "resumo": "Som agudo: 1d8+2 de impacto e atordoa.", "description": "1º círculo. Padrão, alcance curto, 1 criatura ou objeto mundano Pequeno. Fortitude parcial.\nAtordoa por 1 rodada, uma vez por cena. Construtos e objetos mundanos sofrem o dobro, sem RD. Quem passa sofre metade e não fica atordoado. Anula Transmutar Objetos.", "expression": "1d8+2", "danos": [{"dados": "1d8+2", "tipo": "impacto"}], "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/estilhaco.webp", "sprite_mode": "quadrado", "sprite_frames": 21, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura ou objeto mundano Pequeno", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+2 de dano", "custo": 2, "dados": "1d8+2", "repetivel": true, "danos": [{"dados": "1d8+2", "tipo": "impacto"}]},
    {"nome": "Objeto Médio", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Objeto Grande", "custo": 5, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Objeto Enorme", "custo": 9, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Objeto Colossal", "custo": 14, "dados": "", "repetivel": false, "descricao": "Requer 5º círculo."},
    {"nome": "Esfera de 6 m em você", "custo": 5, "dados": "", "repetivel": false, "descricao": "Afeta todas as criaturas e objetos mundanos na área.", "area": {"kind": "esfera", "size": 4, "sprite_mode": "geral"}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Detectar Ameaças", "resumo": "Sinta criaturas hostis e armadilhas a até 18 m.", "description": "1º círculo. Padrão, pessoal, esfera com 18 m de raio, cena, até ser descarregada.\nQuando um perigo entra na área, teste Percepção (CD do mestre). Se passar, sabe se é criatura ou armadilha, a direção e a distância; se falhar, só que ele existe. Acaba depois de detectar.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/detectar.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 18 m de raio", "duracao": "cena, até ser descarregada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Avaliar a criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Descobre também a espécie e a força da aura: tênue (nível ou ND 1 a 6), moderada (7 a 12), poderosa (13 a 20) ou avassaladora."},
    {"nome": "Prontidão", "custo": 2, "dados": "", "repetivel": false, "descricao": "Você não é surpreendido pelo que detectou e tem +5 contra armadilhas. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Discrição", "resumo": "Você parece desinteressante: –10 para notarem você.", "description": "1º círculo. Padrão, alcance pessoal ou toque, você ou 1 objeto, cena. Vontade anula.\nVale para Investigação e Percepção. Em combate, inimigos que comecem o turno a até 9 m testam Vontade ou suas ações hostis ignoram você. Também serve para 1 objeto tocado. Acaba se você causar dano.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8a93a6", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fumaca.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "encantamento", "execucao": "padrão", "alcance": "pessoal ou toque", "alvo": "você ou 1 objeto", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Penalidade de –15", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Contra adivinhação", "custo": 3, "dados": "", "repetivel": false, "descricao": "Magias dessa escola não detectam o alvo. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Disfarce Ilusório", "resumo": "Muda sua aparência: +10 em Enganação para disfarce.", "description": "1º círculo. Padrão, pessoal, cena. Vontade desacredita.\nAltera corpo, voz e equipamento só na aparência, sem dar habilidades nem mudar o que os itens fazem.", "expression": null, "danos": null, "mp_cost": 1, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/ilusao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": "Vontade desacredita", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Pegadinha", "custo": 0, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura, 1 semana: uma mudança pequena e inofensiva, que volta se for removida.", "truque": true, "alvo": "alvo", "aura": false},
    {"nome": "Disfarçar objeto", "custo": 1, "dados": "", "repetivel": false, "descricao": "Alcance curto, 1 objeto, com +10 em Enganação para falsificação.", "alvo": "alvo", "aura": false},
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto. Vontade anula se ela não quiser.", "alvo": "alvo"},
    {"nome": "Cheiro e toque", "custo": 2, "dados": "", "repetivel": false, "descricao": "O bônus para disfarce passa a +20."},
    {"nome": "Criaturas escolhidas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Alcance curto, uma aparência para cada. Vontade anula. Requer 2º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Distração Fugaz", "resumo": "Uma ilusão do que o alvo mais deseja o deixa desprevenido.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide. Vontade anula.\nA magia acha na memória dele uma pessoa, item ou lembrança e mostra a todos uma versão genérica, sem revelar detalhes. Dura 1 rodada.", "expression": null, "danos": null, "mp_cost": 1, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/brilho.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "instantânea", "resistencia": "Vontade anula", "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Abalar a lábia", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falha também sofre –5 em Diplomacia e Intimidação na cena."},
    {"nome": "Qualquer criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Atordoar", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez de desprevenido, atordoado (uma vez por cena)."},
    {"nome": "Alvos escolhidos", "custo": 2, "dados": "", "repetivel": false, "descricao": "Todos os alvos válidos que quiser. Requer 2º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Enfeitiçar", "resumo": "Um humanoide passa a tratar você como amigo.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide, cena. Vontade anula.\nO alvo fica enfeitiçado. Se for hostil ou estiver em combate, tem +5 no teste. Uma ação hostil sua ou de aliados encerra a magia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/coracoes.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Sugestão", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, ele cumpre uma ação que pareça aceitável. Você pode definir uma condição para ela."},
    {"nome": "Espírito ou monstro", "custo": 5, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 espírito ou monstro. Requer 3º círculo."},
    {"nome": "Todos no alcance", "custo": 5, "dados": "", "repetivel": false, "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Escapatória de Hyninn", "resumo": "Reação: +5 em Reflexos ou para desarmar armadilhas.", "description": "1º círculo. Reação, pessoal.\nVale para um teste de Reflexos ou de Ladinagem.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-felino.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "reação", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Evasão", "custo": 3, "dados": "", "repetivel": false, "descricao": "O alvo pode usar Evasão. Só devotos de Hyninn."},
    {"nome": "Pela cena", "custo": 5, "dados": "", "repetivel": false, "descricao": "Execução padrão: vale para todos os testes dessas perícias. Requer 3º círculo.", "aura": true},
    {"nome": "Evasão Aprimorada", "custo": 7, "dados": "", "repetivel": false, "descricao": "Só devotos de Hyninn. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Escudo da Fé", "resumo": "Reação: +2 na Defesa de uma criatura.", "description": "1º círculo. Reação, alcance curto, 1 criatura, 1 turno.\nUm escudo místico aparece para barrar um golpe e dura 1 turno.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos-dourados.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "reação", "alcance": "curto", "alvo": "1 criatura", "duracao": "1 turno", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Até o fim da cena", "custo": 1, "dados": "", "repetivel": false, "descricao": "Padrão, toque.", "aura": true},
    {"nome": "Contra ataques à distância", "custo": 1, "dados": "", "repetivel": false, "descricao": "Também dá camuflagem leve contra eles."},
    {"nome": "+1 na Defesa", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Dividir o dano", "custo": 2, "dados": "", "repetivel": false, "descricao": "Padrão, toque, cena: o alvo sofre metade do dano e você, a outra metade. Acaba fora do alcance curto. Requer 2º círculo.", "aura": true},
    {"nome": "Um dia", "custo": 3, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia. Requer 2º círculo.", "aura": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Escuridão", "resumo": "Um objeto espalha sombras num raio de 6 m.", "description": "1º círculo. Padrão, alcance curto, 1 objeto, cena. Vontade anula (veja texto).\nEscuridão leve: quem está dentro tem camuflagem leve. Luz natural não ilumina a área. Guardar o objeto interrompe o efeito. Se for de alguém contra a vontade, Vontade anula. Anula Luz.", "expression": null, "danos": null, "mp_cost": 1, "color": "#3a3350", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/escuridao.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 objeto", "duracao": "cena", "resistencia": "Vontade anula (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1,5 m de raio", "custo": 1, "dados": "", "repetivel": true, "descricao": "Aumenta a área (ajuste o tamanho na barra do mapa)."},
    {"nome": "Escuridão total", "custo": 2, "dados": "", "repetivel": false, "descricao": "Camuflagem total; ninguém vê dentro nem através da área."},
    {"nome": "Cegar", "custo": 2, "dados": "", "repetivel": false, "descricao": "1 criatura: cega pela cena; se passar em Fortitude, só 1 rodada. Requer 2º círculo.", "area": null},
    {"nome": "Um dia", "custo": 3, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Manto de sombras", "custo": 5, "dados": "", "repetivel": false, "descricao": "Em vez disso, só você: +10 em Furtividade e camuflagem leve. Requer 2º círculo.", "area": null},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Espírito Balístico", "resumo": "Torreta mágica: 1d6+1 por rodada no inimigo mais próximo.", "description": "1º círculo. Padrão, alcance curto, 1 criatura conjurada, sustentada.\nO espírito não sai do lugar. No início dos seus turnos, atira no inimigo mais próximo em alcance médio. Tem sua Defesa e 20 PV, é imune ao que pede Fortitude ou Vontade e sempre falha em Reflexos.", "expression": "1d6+1", "danos": [{"dados": "1d6+1", "tipo": "perfuração"}], "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/conjuracao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": {"nome": "Espírito Balístico", "quantidade": 1, "tamanho": 0.5, "imagem": null, "cor": null}, "circulo": 1, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura conjurada", "duracao": "sustentada", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "+1 dado de dano", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Limite de dados: seu círculo máximo."},
    {"nome": "Dois espíritos", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo.", "ajudante": {"nome": "Espírito Balístico", "quantidade": 1, "tamanho": 0.5}},
    {"nome": "Três espíritos", "custo": 5, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo.", "ajudante": {"nome": "Espírito Balístico", "quantidade": 2, "tamanho": 0.5}},
    {"nome": "Disparo elemental", "custo": 3, "dados": "", "repetivel": false, "descricao": "O dado vira d8, do tipo da sua habilidade racial. Só golem elemental, qareen ou kallyanach.", "dados_base": "1d8+1"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Euforia de Valkaria", "resumo": "Imune a medo e +1 em ataque quando em desvantagem.", "description": "1º círculo. Padrão, pessoal, cena.\nDesvantagem é enfrentar o dobro de inimigos ou ND maior que o do grupo.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fogos.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Só devotos de Valkaria.", "alvo": "alvo"},
    {"nome": "+1 no bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Reação", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, imune a medo e +5 em Vontade por 1 rodada. Requer 2º círculo.", "aura": false},
    {"nome": "Aliados a 3 m", "custo": 2, "dados": "", "repetivel": false, "descricao": "Você e todos os aliados na área. Requer 2º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Execução de Thwor", "resumo": "Seu próximo acerto num alvo com medo é crítico.", "description": "1º círculo. Ação de movimento, alcance curto, 1 humanoide sob efeito de uma condição de medo, 1 rodada. Vontade anula.\nSe o ataque já for crítico, o multiplicador aumenta em 1.", "expression": null, "danos": null, "mp_cost": 1, "color": "#b3202e", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-caveira-espada.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "necromancia", "execucao": "movimento", "alcance": "curto", "alvo": "1 humanoide sob efeito de uma condição de medo", "duracao": "1 rodada", "resistencia": "Vontade anula", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Qualquer criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Ainda precisa estar sob uma condição de medo. Requer 2º círculo."},
    {"nome": "Condição mental", "custo": 5, "dados": "", "repetivel": false, "descricao": "Em vez de medo, vale qualquer condição mental. Requer 3º círculo."},
    {"nome": "Golpe de misericórdia", "custo": 7, "dados": "", "repetivel": false, "descricao": "Se o ataque já for crítico, causa esse efeito. Só devotos de Thwor. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Farejar Fortuna", "resumo": "Descubra se há tesouro em alcance longo.", "description": "1º círculo. Padrão, pessoal, cena.\nConta itens valiosos que ninguém inteligente carregue. A magia só diz se há ou não: nada de direção, valor ou perigos.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/brilho.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Identificar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, toque: +5 para identificar um item recém-encontrado.", "aura": false},
    {"nome": "Localizar", "custo": 2, "dados": "", "repetivel": false, "descricao": "+5 em perícias para achar o tesouro."},
    {"nome": "Sorte no saque", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, ao rolar um tesouro, role dois dados e escolha."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Flecha de Luz", "resumo": "Flecha luminosa: 2d8+2 e ofusca.", "description": "1º círculo. Padrão, alcance médio, 1 criatura. Reflexos parcial.\nQuem passa sofre metade e não fica ofuscado.", "expression": "2d8+2", "danos": [{"dados": "2d8+2", "tipo": "luz"}], "mp_cost": 1, "color": "#ffe27a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/golpe-divino.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": "/sprites/projeteis/flecha-de-luz.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Vingança", "custo": 1, "dados": "", "repetivel": false, "descricao": "Contra quem feriu você ou aliados na última rodada, os dados viram d10.", "dados_base": "2d10+2"},
    {"nome": "Inimigo dos elfos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Contra 1 duyshidakk ou devoto de Aharadak, Tauron ou Thwor, os dados viram d10. Só elfos.", "dados_base": "2d10+2"},
    {"nome": "+1d8+1 de dano", "custo": 2, "dados": "1d8+1", "repetivel": true, "descricao": "Se os dados virarem d10, role 1d10+1 à parte."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite de alvos extras: seu círculo máximo."},
    {"nome": "Cegar", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem falha fica cego por 1 rodada e depois ofuscado. Só arcanos. Requer 2º círculo."},
    {"nome": "Luz que protege", "custo": 2, "dados": "", "repetivel": false, "descricao": "Para cada alvo que falhar, o próximo aliado a feri-lo recebe metade do dano da magia em PV temporários. Só divinos. Requer 2º círculo."},
    {"nome": "Arco de luz", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez disso, sustentada: seu arco arcano ilumina, causa +2d8+2 de luz e ofusca. Só arqueiros de Lenórienn.", "alvo": "voce"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Frescor de Lena", "resumo": "Limpa fumaça, gás e veneno do ar em 9 m.", "description": "1º círculo. Padrão, pessoal, raio de 9 m.\nProtege você e aliados na área. Não remove efeitos de magias de 2º círculo ou maior.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/magias/coroa-de-flores.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "raio de 9 m", "duracao": "instantânea", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "+1 círculo afetado", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Suspender doença", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, toque, 1 criatura: suprime uma doença por 1 dia. Requer 2º círculo.", "area": null, "alvo": "alvo"},
    {"nome": "Combater doença", "custo": 3, "dados": "", "repetivel": false, "descricao": "Como a anterior, e o alvo tem +5 no teste da doença nesse dia. Só devotos de Lena. Requer 3º círculo.", "area": null, "alvo": "alvo"},
    {"nome": "Recuperar atributo", "custo": 9, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura recupera 1 ponto de atributo perdido por doença. Componente: ervas (T$ 1.000). Só devotos de Lena. Requer 4º círculo.", "area": null, "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Futuro Melhor", "resumo": "Reação: +2 num teste que você acabou de rolar.", "description": "1º círculo. Reação, pessoal.\nPrecisa ser antes de o mestre dizer o resultado.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dado.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "adivinhação", "execucao": "reação", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Bônus de 1d4+2", "custo": 2, "dados": "1d4+2", "repetivel": false, "descricao": "Role 1d4+2 no lugar de +2. Só devotos de Thyatis."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Fúria dos Antepassados", "resumo": "O espírito de um ancestral acusa e pune o alvo.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide. Vontade parcial.\nO alvo fica pasmo por 1 rodada (só na primeira vez na cena). Quem passa sofre metade e não fica.", "expression": "1d6+1d6", "danos": [{"dados": "1d6", "tipo": "psíquico"}, {"dados": "1d6", "tipo": "luz"}], "mp_cost": 1, "color": "#ffe27a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sino.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Criatura inteligente", "custo": 0, "dados": "", "repetivel": false, "descricao": "Afeta 1 criatura com Inteligência –3 ou mais. Só devotos de Lin-Wu."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true, "descricao": "Requer 2º círculo."},
    {"nome": "+1d6 de cada dano", "custo": 4, "dados": "1d6+1d6", "repetivel": true, "danos": [{"dados": "1d6", "tipo": "psíquico"}, {"dados": "1d6", "tipo": "luz"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Hipnotismo", "resumo": "Deixa um animal ou humanoide fascinado.", "description": "1º círculo. Padrão, alcance curto, 1 animal ou humanoide, 1d4 rodadas. Vontade anula.\nO alvo precisa perceber você. Em combate, ele tem +5 no teste. Quem passa fica imune por um dia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mandala.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 animal ou humanoide", "duracao": "1d4 rodadas", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Pasmo por 1 rodada", "custo": 0, "dados": "", "repetivel": false, "descricao": "Em vez de fascinado, o alvo fica pasmo, uma vez por cena.", "truque": true, "aura": false},
    {"nome": "Discreta", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem passa não percebe que foi alvo de magia."},
    {"nome": "Alvos escolhidos", "custo": 2, "dados": "", "repetivel": false, "descricao": "Animais ou humanoides à sua escolha.", "alvo": "varios"},
    {"nome": "Sustentada", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Espíritos e monstros", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Construtos e mortos-vivos também", "custo": 5, "dados": "", "repetivel": false, "descricao": "Afeta construtos, espíritos, monstros e mortos-vivos. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Infligir Ferimentos", "resumo": "Seu toque causa 2d8+2 de trevas.", "description": "1º círculo. Padrão, toque, 1 criatura. Fortitude reduz à metade.\nNum morto-vivo, cura a mesma quantia. Anula Curar Ferimentos.", "expression": "2d8+2", "danos": [{"dados": "2d8+2", "tipo": "trevas"}], "mp_cost": 1, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-mao-vermelha.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Enfraquecer", "custo": 1, "dados": "", "repetivel": false, "descricao": "O alvo fica fraco pela cena; passar no teste evita."},
    {"nome": "+1d8+1 de dano", "custo": 2, "dados": "1d8+1", "repetivel": true},
    {"nome": "Golpe junto", "custo": 2, "dados": "", "repetivel": false, "descricao": "Sem teste de resistência: você faz um ataque corpo a corpo e, se acertar, soma o efeito da magia ao dano."},
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Infortúnio de Sszzaas", "resumo": "O alvo sofre –2 na pior resistência dele.", "description": "1º círculo. Padrão, alcance curto, 1 criatura, cena. Vontade anula.\nVale para a resistência que era originalmente a mais baixa.", "expression": null, "danos": null, "mp_cost": 1, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-aranha.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Vulnerável a veneno", "custo": 1, "dados": "", "repetivel": false, "descricao": "Perde a imunidade a venenos até o fim da próxima rodada. Requer 2º círculo."},
    {"nome": "Mais –1", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Cristal de segredos", "custo": 3, "dados": "", "repetivel": false, "descricao": "Se o alvo morrer, deixa um cristal; quebrá-lo ao resolver uma busca dá +2 num teste de perícia. Só devotos de Sszzaas. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Instante Estoico", "resumo": "Reação: redução 10 contra um dano não mágico.", "description": "1º círculo. Reação, pessoal.\nUse quando sofrer o dano.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos-dourados.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "reação", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Redução 20", "custo": 1, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Três usos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Execução padrão, dura a cena: use a redução 10 até três vezes. Só devotos de Khalmyr. Requer 3º círculo.", "aura": true},
    {"nome": "Devolver o golpe", "custo": 2, "dados": "", "repetivel": false, "descricao": "Cada 10 de dano reduzido no turno soma 1d6 de essência ao seu próximo dano, até a próxima rodada."},
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Só devotos de Khalmyr.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Leque Cromático", "resumo": "Cone de luzes que atordoa e ofusca.", "description": "1º círculo. Padrão, pessoal, cone de 4,5 m. Vontade parcial.\nAnimais e humanoides na área ficam atordoados por 1 rodada (uma vez por cena; Vontade anula) e ofuscados pela cena. Não afeta quem é cego.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": "cone", "area_size": 3, "sprite_url": "/sprites/magias/cone-energia.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 4,5 m", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Vulneráveis", "custo": 2, "dados": "", "repetivel": false, "descricao": "Os afetados também ficam vulneráveis pela cena."},
    {"nome": "Espíritos e monstros", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Construtos e mortos-vivos também", "custo": 5, "dados": "", "repetivel": false, "descricao": "Afeta construtos, espíritos, monstros e mortos-vivos. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Luz", "resumo": "Um objeto ilumina um raio de 6 m.", "description": "1º círculo. Padrão, alcance curto, 1 objeto, cena. Vontade anula (veja texto).\nA luz não dá calor. Guardar o objeto a interrompe. Se for de alguém contra a vontade, Vontade anula. Anula Escuridão. Melhorias marcadas com (A) são só arcanas e com (D), só divinas.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ffe27a", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/luar.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 objeto", "duracao": "cena", "resistencia": "Vontade anula (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "(A) Ofuscar", "custo": 0, "dados": "", "repetivel": false, "descricao": "1 criatura fica ofuscada pela cena.", "area": null},
    {"nome": "+3 m de raio", "custo": 1, "dados": "", "repetivel": true, "descricao": "Aumenta a área (ajuste o tamanho na barra do mapa)."},
    {"nome": "Um dia", "custo": 2, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Permanente", "custo": 2, "dados": "", "repetivel": false, "descricao": "Componente: pó de rubi (T$ 50). Não combina com outras melhorias. Requer 2º círculo."},
    {"nome": "(A) Quatro globos", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance longo: globos que você move com uma ação livre por rodada. Quem divide espaço com um fica ofuscado e bem visível. Requer 2º círculo.", "area": null},
    {"nome": "(D) Luz do sol", "custo": 2, "dados": "", "repetivel": false, "descricao": "Conta como luz solar. Aliados na área estabilizam e não sangram; inimigos ficam ofuscados. Requer 2º círculo."},
    {"nome": "(D) Halo", "custo": 5, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura: +10 em Diplomacia e redução de trevas 10. Requer 2º círculo.", "area": null},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Maaais Klunc", "resumo": "Força +10, Inteligência –3 e nenhuma magia.", "description": "1º círculo. Padrão, pessoal, cena.\nSeu valor de Inteligência vira –3, e penalidades ainda se somam. Você não pode encerrar a magia por vontade própria. O mestre pode pedir testes de Inteligência para tarefas bem simples.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-punho.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura voluntária. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Contra a vontade", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto, 1 criatura; Vontade evita. Requer 3º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Magia Dadivosa", "resumo": "Role 1d4 por turno: no 4, ganhe 1 PM temporário.", "description": "1º círculo. Ação de movimento, pessoal, cena, até ser descarregada.\nO PM só serve para melhorias de magias. Acaba quando você somar 4 PM. Só uma vez por cena.", "expression": "1d4", "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fogos.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "movimento", "alcance": "pessoal", "alvo": "você", "duracao": "cena, até ser descarregada", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Dádiva maior", "custo": 0, "dados": "", "repetivel": false, "descricao": "Execução padrão: ganha 2 PM por vez, até somar 8. Só devotos de Wynna."},
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 3º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Névoa", "resumo": "Nuvem de 6 m de raio que esconde quem está dentro.", "description": "1º círculo. Padrão, alcance curto, nuvem com 6 m de raio e 6 m de altura, cena.\nA até 1,5 m, camuflagem leve; a partir de 3 m, total. Vento forte a dispersa em 4 rodadas; vendaval, em 1. Não funciona sob a água.", "expression": null, "danos": null, "mp_cost": 1, "color": "#d5dde6", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/nevoa.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "nuvem com 6 m de raio e 6 m de altura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Sob a água", "custo": 1, "dados": "", "repetivel": false, "descricao": "Vira uma nuvem de tinta."},
    {"nome": "Enxergar através", "custo": 2, "dados": "", "repetivel": false, "descricao": "Vale para as criaturas que você escolher. Requer 2º círculo."},
    {"nome": "Fedor", "custo": 2, "dados": "", "repetivel": false, "descricao": "No início dos seus turnos, quem está dentro, ou tem faro em alcance curto, testa Fortitude ou fica enjoado por 1 rodada."},
    {"nome": "Cáustica", "custo": 2, "dados": "", "repetivel": false, "descricao": "2d4 de ácido em quem está dentro, no início dos seus turnos. =2d4 ácido"},
    {"nome": "+2d4 de ácido", "custo": 3, "dados": "2d4", "repetivel": true, "descricao": "Exige a melhoria Cáustica.", "danos": [{"dados": "2d4", "tipo": "ácido"}]},
    {"nome": "Quase sólida", "custo": 5, "dados": "", "repetivel": false, "descricao": "Quem está dentro anda só 3 m e sofre –2 em ataque e dano."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Orbe do Oceano", "resumo": "Globo de água do mar: camuflagem e cobertura leves.", "description": "1º círculo. Padrão, pessoal, sustentada.\nOcupa seu quadrado e acompanha você.", "expression": null, "danos": null, "mp_cost": 1, "color": "#3f8fd1", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/bolhas.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Submerso", "custo": 2, "dados": "", "repetivel": false, "descricao": "Você precisa prender a respiração, mas sofre metade do dano de armas de corte e impacto que não sejam naturais, e suas habilidades de submerso funcionam. Só devotos do Oceano."},
    {"nome": "Até o fim da cena", "custo": 4, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Orientação", "resumo": "O alvo rola dois dados no próximo teste de perícia.", "description": "1º círculo. Padrão, alcance curto, 1 criatura, 1 rodada.\nEle fica com o melhor resultado.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/orbe-de-luz.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "1 rodada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Um atributo, pela cena", "custo": 2, "dados": "", "repetivel": false, "descricao": "Vale para todos os testes de perícia de um atributo, menos ataque e resistência. Requer 2º círculo.", "aura": true},
    {"nome": "Físicos ou mentais", "custo": 5, "dados": "", "repetivel": false, "descricao": "Como a anterior, para três atributos: físicos ou mentais. Requer 3º círculo.", "aura": true},
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Ossos de Adamante", "resumo": "Redução de impacto 5 e fortificação 25%.", "description": "1º círculo. Padrão, pessoal, cena.\nSeu corpo não muda de forma. Se sofrer metamorfose, você perde 1d6 PV por PM gasto nela e fica lento enquanto a magia durar. Não afeta construtos.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8a93a6", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-escudo.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura viva.", "alvo": "alvo"},
    {"nome": "Mais resistente", "custo": 2, "dados": "", "repetivel": false, "descricao": "RD 5 contra tudo e fortificação 50%. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Paixão de Marah", "resumo": "+2 em perícias de Carisma, menos Intimidação.", "description": "1º círculo. Padrão, pessoal, cena.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 1, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/coracoes.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Carisma +1", "custo": 1, "dados": "", "repetivel": false, "descricao": "Não dá PV nem PM. Só devotos de Marah."},
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "alvo"},
    {"nome": "Um dia", "custo": 3, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia. Só devotos de Marah. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Percepção Rubra", "resumo": "Veja instantes do futuro: +1 em ataque, Reflexos e Defesa.", "description": "1º círculo. Padrão, pessoal, cena.\nUma percepção do tempo como a dos lefeu.", "expression": null, "danos": null, "mp_cost": 1, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-olho-mau.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "alvo"},
    {"nome": "+1 no bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "Só devotos de Aharadak. Limite: seu círculo máximo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Perdição", "resumo": "Inimigos escolhidos sofrem –1 em ataque e dano.", "description": "1º círculo. Padrão, alcance curto, criaturas escolhidas, cena.\nNão há teste para resistir. Anula Bênção.", "expression": null, "danos": null, "mp_cost": 1, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas-cruzadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "criaturas escolhidas", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mais –1", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Perturbação Sombria", "resumo": "Sombras e gemidos em 6 m: –5 em Percepção.", "description": "1º círculo. Padrão, pessoal, cena.\nA aura acompanha você e afeta todas as outras criaturas.", "expression": null, "danos": null, "mp_cost": 1, "color": "#4b2a66", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/hadar.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Aura de 9 m", "custo": 2, "dados": "", "repetivel": false, "area": {"kind": "esfera", "size": 6}},
    {"nome": "Assustadora", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem começa o turno na área testa Vontade ou fica abalado; quem passa fica imune na cena. Só devotos de Tenebra. Requer 2º círculo."},
    {"nome": "Em outro alvo", "custo": 5, "dados": "", "repetivel": false, "descricao": "Toque: a aura sai de 1 criatura ou objeto."},
    {"nome": "Escolher afetados", "custo": 5, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Lugar assombrado", "custo": 9, "dados": "", "repetivel": false, "descricao": "1 hora de execução, alcance curto, permanente numa área. Componente: incenso e óleos (T$ 1.000). Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Poder de Kallyadranoch", "resumo": "Até o fim do turno, +2 na CD dos seus danos elementais.", "description": "1º círculo. Ação de movimento, pessoal, 1 turno.\nVale para habilidades mágicas que causem ácido, eletricidade, fogo ou frio.", "expression": null, "danos": null, "mp_cost": 1, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/explosao-fogo.webp", "sprite_mode": "quadrado", "sprite_frames": 24, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "movimento", "alcance": "pessoal", "alvo": "você", "duracao": "1 turno", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Marca do dragão", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falhar também sofre: ácido, vulnerável na cena; eletricidade, atordoado por 1 rodada (uma vez por cena); fogo, em chamas e vulnerável; frio, lento na cena. Só devotos de Kallyadranoch. Requer 2º círculo."},
    {"nome": "CD +1", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Posse de Arsenal", "resumo": "Vínculo com um item: difícil de tirar e volta à sua mão.", "description": "1º círculo. Padrão, pessoal, 1 item empunhado, 1 dia.\nVocê tem +5 contra desarmar, quebrar e para notar furto dele. Se for tirado de você e estiver em alcance curto, volta com uma ação livre.", "expression": null, "danos": null, "mp_cost": 1, "color": "#c9a27a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "1 item empunhado", "duracao": "1 dia", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Arma arremessada", "custo": 2, "dados": "", "repetivel": false, "descricao": "Também volta se você mesmo a arremessou. Só devotos de Arsenal."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Primor Atlético", "resumo": "O alvo recebe +9 m de deslocamento e +10 em Atletismo.", "description": "1º círculo. Padrão, toque, 1 criatura, cena.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-felino.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Salto", "custo": 1, "dados": "", "repetivel": false, "descricao": "Mais +20 em Atletismo para saltar."},
    {"nome": "Escalar paredes", "custo": 1, "dados": "", "repetivel": false, "descricao": "Anda por paredes e tetos sem teste, com as mãos livres, e não fica desprevenido."},
    {"nome": "Bote", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, ação de movimento, só você: salta até uma criatura em alcance curto. Se a atacar corpo a corpo no turno, conta como investida e causa um dado extra de dano.", "alvo": "voce", "aura": false},
    {"nome": "Perícias físicas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Rola dois dados em perícias de Força, Destreza ou Constituição, menos ataque e resistência. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Profanar", "resumo": "Área impura: dano de trevas tem efeito máximo.", "description": "1º círculo. Padrão, alcance longo, esfera com 9 m de raio, 1 dia.\nTambém maximiza os PV que esses efeitos curam em mortos-vivos. Não funciona onde houver símbolo visível de outro deus. Anula Consagrar.", "expression": null, "danos": null, "mp_cost": 1, "color": "#6b4fa0", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/magias/aura-sombria.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "longo", "alvo": "esfera com 9 m de raio", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Fortalecer mortos-vivos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Mortos-vivos na área recebem +2 em testes e na Defesa."},
    {"nome": "Mais +1 para mortos-vivos", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Permanente", "custo": 9, "dados": "", "repetivel": false, "descricao": "1 hora de execução. Componente: incenso e óleos (T$ 1.000). Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Proteção Divina", "resumo": "O alvo recebe +2 em testes de resistência.", "description": "1º círculo. Padrão, toque, 1 criatura, cena.\nUma barreira invisível o protege até o fim da cena.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos-dourados.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 no bônus", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Reação", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, alcance curto: +5 no próximo teste de resistência, em até 1 rodada. Soma com o efeito normal.", "aura": false},
    {"nome": "Aliados em 3 m de raio", "custo": 2, "dados": "", "repetivel": false, "descricao": "Vale para todos na área. Requer 2º círculo.", "alvo": "varios"},
    {"nome": "Mente firme", "custo": 5, "dados": "", "repetivel": false, "descricao": "O alvo fica imune a medo e efeitos mentais. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Proteção de Tauron", "resumo": "Protegido: +2 na Defesa e você corre até ele.", "description": "1º círculo. Ação de movimento, alcance curto, 1 criatura que não você, cena.\nSeu deslocamento dobra ao ir na direção dele. Você sabe onde ele está e se está ferido ou com alguma condição, a qualquer distância. Não pode ser lançada em você nem enquanto você for protegido de alguém.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-escudo-alado.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "movimento", "alcance": "curto", "alvo": "1 criatura que não você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Toque à distância", "custo": 2, "dados": "", "repetivel": false, "descricao": "Suas habilidades mágicas de toque alcançam o protegido em alcance curto."},
    {"nome": "Defesa +2", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: o dobro do seu círculo máximo. Requer 2º círculo."},
    {"nome": "Revide", "custo": 2, "dados": "", "repetivel": false, "descricao": "Uma vez por rodada, se alguém for hostil ao protegido, gaste 1 PM para atacá-lo corpo a corpo, se alcançar. Só minotauros."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Punho de Mitral", "resumo": "Sua mão vira mitral: +1 em ataque e na margem de ameaça.", "description": "1º círculo. Padrão, pessoal, cena.\nVale para ataques desarmados com a mão livre, com dano letal ou não. A mão manipula venenos sem risco.", "expression": null, "danos": null, "mp_cost": 1, "color": "#c9d6e8", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-mao.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Bônus de +2", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Item de mitral", "custo": 5, "dados": "", "repetivel": false, "descricao": "A arma ou item esotérico nessa mão ganha os benefícios do mitral. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Resistência a Energia", "resumo": "O alvo recebe redução 10 contra um tipo de energia.", "description": "1º círculo. Padrão, toque, 1 criatura, cena.\nEscolha entre ácido, eletricidade, fogo, frio, luz e trevas.", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/campo-de-energia.webp", "sprite_mode": "quadrado", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Redução +5", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Um dia", "custo": 2, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia. Requer 2º círculo."},
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 3º círculo.", "alvo": "varios"},
    {"nome": "Todos os tipos", "custo": 5, "dados": "", "repetivel": false, "descricao": "A redução vale para os seis tipos. Requer 3º círculo."},
    {"nome": "Imunidade", "custo": 9, "dados": "", "repetivel": false, "descricao": "Imune a um dos tipos. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Santuário", "resumo": "Quem tentar atacar o alvo precisa passar em Vontade.", "description": "1º círculo. Padrão, toque, 1 criatura, cena. Vontade anula.\nQuem falha perde a ação e não pode tentar de novo enquanto a magia durar. Não protege contra áreas. Se o próprio alvo fizer uma ação hostil, a magia acaba; curar e ajudar é permitido.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos-dourados.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Invisível a irracionais", "custo": 1, "dados": "", "repetivel": false, "descricao": "Escolha animal, construto ou morto-vivo: os desse tipo com Inteligência –4 ou menos não percebem o alvo."},
    {"nome": "Contra áreas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Atacar uma área que inclua o alvo também exige o teste; quem falha só tenta de novo se ele sair dela."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Seta Infalível de Talude", "resumo": "Duas setas que nunca erram, 1d4+1 cada.", "description": "1º círculo. Padrão, alcance médio, criaturas escolhidas.\nDistribua as setas entre os alvos ou concentre-as num só. A rolagem soma todas: em alvos diferentes, separe os dados. Bônus no dano de magias valem para uma seta só.", "expression": "2d4+2", "danos": [{"dados": "2d4+2", "tipo": "essência"}], "mp_cost": 1, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/estrela.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": "/sprites/projeteis/raio-purpura.webp", "efeito_em": "varios", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "criaturas escolhidas", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Três setas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Rola 3d4+3.", "dados_base": "3d4+3"},
    {"nome": "Cinco setas", "custo": 4, "dados": "", "repetivel": false, "descricao": "Rola 5d4+5. Requer 2º círculo.", "dados_base": "5d4+5"},
    {"nome": "Dez setas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Rola 10d4+10. Requer 4º círculo.", "dados_base": "10d4+10"},
    {"nome": "Duas lanças", "custo": 2, "dados": "", "repetivel": false, "descricao": "Lanças que caem do céu, 1d8+1 cada. Requer 2º círculo.", "dados_base": "2d8+2"},
    {"nome": "Três lanças", "custo": 4, "dados": "", "repetivel": false, "descricao": "Já soma lanças e três projéteis. Requer 2º círculo.", "dados_base": "3d8+3"},
    {"nome": "Cinco lanças", "custo": 6, "dados": "", "repetivel": false, "descricao": "Já soma lanças e cinco projéteis. Requer 2º círculo.", "dados_base": "5d8+5"},
    {"nome": "Dez lanças", "custo": 11, "dados": "", "repetivel": false, "descricao": "Já soma lanças e dez projéteis. Requer 4º círculo.", "dados_base": "10d8+10"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sigilo de Sszzaas", "resumo": "–5 em testes para descobrir algo sobre você, por 1 dia.", "description": "1º círculo. Padrão, pessoal, 1 dia.\nVale para notar, investigar, reconhecer e perceber suas mentiras.", "expression": null, "danos": null, "mp_cost": 1, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-cego.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "1 dia", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Requer 2º círculo.", "alvo": "alvo"},
    {"nome": "Contra detecção", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem usa magia para detectar você testa Vontade; se falhar, ela não funciona, nem as próximas tentativas dessa criatura. Requer 2º círculo."},
    {"nome": "Penalidade de –10", "custo": 2, "dados": "", "repetivel": false, "descricao": "Só devotos de Sszzaas."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Siroco de Azgher", "resumo": "Areia que esfola: 3d6, menos contra armaduras.", "description": "1º círculo. Padrão, alcance curto, 1 criatura. Reflexos reduz à metade.\nContra armadura leve, 2d6; contra pesada, 1d6.", "expression": "3d6", "danos": [{"dados": "3d6", "tipo": "corte"}], "mp_cost": 1, "color": "#e0b050", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/pedras.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Contra armadura leve", "custo": 0, "dados": "", "repetivel": false, "descricao": "Rola 2d6.", "dados_base": "2d6"},
    {"nome": "Contra armadura pesada", "custo": 0, "dados": "", "repetivel": false, "descricao": "Rola 1d6.", "dados_base": "1d6"},
    {"nome": "+1d6 de dano", "custo": 1, "dados": "1d6", "repetivel": true},
    {"nome": "Dano de luz", "custo": 1, "dados": "", "repetivel": false, "descricao": "O dano passa a ser de luz."},
    {"nome": "Cone de 9 m", "custo": 1, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo.", "area": {"kind": "cone", "size": 6, "sprite_url": "/sprites/magias/cone-fogo.webp", "sprite_mode": "geral", "sprite_frames": 19}},
    {"nome": "Queimar e sangrar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falha fica em chamas e sangrando. Só devotos de Azgher."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sono", "resumo": "O alvo adormece ou, em perigo, fica exausto.", "description": "1º círculo. Padrão, alcance curto, 1 humanoide, cena. Vontade parcial.\nQuem falha fica inconsciente e caído. Em combate ou outro perigo, fica exausto por 1 rodada e depois fatigado. Quem passa fica fatigado por 1d4 rodadas.", "expression": null, "danos": null, "mp_cost": 1, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sono.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Exaustão longa", "custo": 2, "dados": "", "repetivel": false, "descricao": "Exausto por 1d4+1 rodadas, em vez de 1."},
    {"nome": "Qualquer criatura", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Alvos escolhidos", "custo": 5, "dados": "", "repetivel": false, "descricao": "Todos os alvos válidos que quiser no alcance.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sorriso da Fortuna", "resumo": "Trapaceie: role dois dados em Jogatina, três vezes.", "description": "1º círculo. Padrão, pessoal, 1 dia, até ser descarregada.\nFica com o melhor resultado. Vale para jogos mundanos, por até 1 dia. Grandes cassinos vigiam o uso desta magia.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dado.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "1 dia, até ser descarregada", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Primeiro teste", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, reação: role dois dados no seu primeiro teste de uma perícia na cena. Só devotos de Hyninn."},
    {"nome": "+1 uso", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Azarar outro", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, reação discreta, alcance curto: 1 jogador rola dois dados e usa o pior.", "alvo": "alvo"},
    {"nome": "Número da sorte", "custo": 3, "dados": "", "repetivel": false, "descricao": "Escolha um número: se sair em qualquer dado, conta como 20 natural. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Suporte Ambiental", "resumo": "Imune a calor e frio extremos, e respira na água, por 1 dia.", "description": "1º círculo. Padrão, toque, 1 criatura, 1 dia.\nQuem respira água passa a respirar ar. O alvo também não sufoca em fumaça densa.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/bolhas.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Teia", "resumo": "Fibras pegajosas que enredam quem estiver na área.", "description": "1º círculo. Padrão, alcance curto, cubo com 6 m de lado, cena. Reflexos anula.\nLibertar-se: ação padrão e Acrobacia ou Atletismo. A área é terreno difícil. Fogo queima as teias e solta os presos, mas os deixa em chamas.", "expression": null, "danos": null, "mp_cost": 1, "color": "#e6e6ea", "area_kind": "quadrado", "area_size": 4, "sprite_url": "/sprites/magias/teia.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "cubo com 6 m de lado", "duracao": "cena", "resistencia": "Reflexos anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Imobilizar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falha também fica imóvel."},
    {"nome": "Continua prendendo", "custo": 2, "dados": "", "repetivel": false, "descricao": "No início dos seus turnos, quem está na área testa de novo. Requer 2º círculo."},
    {"nome": "+1 cubo de 1,5 m", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Toque Chocante", "resumo": "Mão elétrica: 2d8+2.", "description": "1º círculo. Padrão, toque, 1 criatura. Fortitude reduz à metade.\nQuem usa armadura de metal ou carrega muito metal tem –5 no teste.", "expression": "2d8+2", "danos": [{"dados": "2d8+2", "tipo": "eletricidade"}], "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/raio.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+1 de dano", "custo": 1, "dados": "1d8+1", "repetivel": true},
    {"nome": "Golpe junto", "custo": 2, "dados": "", "repetivel": false, "descricao": "Sem teste de resistência: você faz um ataque corpo a corpo e, se acertar, soma o dano da magia."},
    {"nome": "Raios em volta", "custo": 2, "dados": "", "repetivel": false, "descricao": "Afeta todos a até 6 m de você.", "area": {"kind": "esfera", "size": 4, "sprite_mode": "geral"}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Toque de Megalokk", "resumo": "Você vira monstro e ganha uma arma natural.", "description": "1º círculo. Padrão, pessoal, cena.\nVocê tem +5 em Intimidação e –5 nas outras perícias de Carisma. Escolha chifre, ferrão ou mordida (1d6, crítico x2, perfuração). Uma vez por rodada, ao atacar com outra arma, gaste 1 PM para um ataque extra com ela. A rolagem é o dano dessa arma: some seus bônus.", "expression": "1d6", "danos": null, "mp_cost": 1, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/garras.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Margem de ameaça +1", "custo": 1, "dados": "", "repetivel": true, "descricao": "Nas suas armas naturais."},
    {"nome": "Dano maior", "custo": 2, "dados": "1d8", "repetivel": false, "descricao": "O dano das armas naturais sobe um passo. Requer 3º círculo.", "dados_base": "", "danos": [{"dados": "1d8", "tipo": "perfuração"}]},
    {"nome": "Couro grosso", "custo": 5, "dados": "", "repetivel": false, "descricao": "RD 5. Só devotos de Megalokk. Requer 2º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Toque do Horizonte", "resumo": "O alcance de uma arma à distância sobe um passo.", "description": "1º círculo. Padrão, toque, 1 arma de ataque à distância, cena.\nCurto vira médio, médio vira longo e longo dobra. Conta como bônus de encanto.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/olho-cacador.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 arma de ataque à distância", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Mira limpa", "custo": 1, "dados": "", "repetivel": false, "descricao": "Ignora camuflagem leve e cobertura leve."},
    {"nome": "+1 em ataque e dano", "custo": 1, "dados": "", "repetivel": false, "descricao": "No alcance original da arma."},
    {"nome": "Mais +1 em ataque e dano", "custo": 2, "dados": "", "repetivel": true, "descricao": "Exige a anterior. Limite: seu círculo máximo."},
    {"nome": "Margem de ameaça +1", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Arma dançarina", "custo": 5, "dados": "", "repetivel": false, "descricao": "Em vez disso, sustentada: uma arma de arremesso ganha o encanto dançarina. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Tranca Arcana", "resumo": "Tranca um objeto: +10 na CD para abrir.", "description": "1º círculo. Padrão, toque, 1 objeto Grande ou menor, permanente.\nVale para Força e Ladinagem. Você abre a própria tranca sem esforço. Componente: chave de bronze (T$ 25).", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 objeto Grande ou menor", "duracao": "permanente", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Abrir ou fechar", "custo": 0, "dados": "", "repetivel": false, "descricao": "Alcance curto: abre ou fecha um objeto até Grande que não esteja trancado.", "truque": true},
    {"nome": "Destrancar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, alcance curto: abre portas, baús e janelas trancados ou barrados, dissipa Tranca Arcana e solta grilhões e correntes."},
    {"nome": "CD +5", "custo": 5, "dados": "", "repetivel": true},
    {"nome": "Qualquer tamanho", "custo": 5, "dados": "", "repetivel": false, "descricao": "Até os portões de um castelo. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Tranquilidade", "resumo": "O alvo se acalma e deixa de atacar.", "description": "1º círculo. Padrão, alcance curto, 1 animal ou humanoide, cena. Vontade parcial.\nQuem falha fica indiferente e não faz nada agressivo; quem passa sofre –2 em ataques. Qualquer ação hostil contra ele ou os aliados dele encerra a magia, e a atitude anterior volta, ou fica pior.", "expression": null, "danos": null, "mp_cost": 1, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/borboletas.webp", "sprite_mode": "quadrado", "sprite_frames": 24, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 animal ou humanoide", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Qualquer criatura", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Criaturas escolhidas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance médio. Requer 3º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Transmutar Objetos", "resumo": "Molda matéria bruta num objeto de até T$ 25 pela cena.", "description": "1º círculo. Padrão, toque, matéria-prima, como madeira, rochas, ossos, cena.\nCria algo Pequeno ou menor, como um balde ou uma espada. Volta ao que era no fim da cena ou se tocar chumbo. Não faz consumíveis nem mecanismos complexos. Anula Despedaçar.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/engenho.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "matéria-prima, como madeira, rochas, ossos", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Pequenos reparos", "custo": 0, "dados": "", "repetivel": false, "descricao": "Muda a cor, limpa, suja, aquece ou esfria 1 objeto Minúsculo, ou cura 1 PV dele. Uma vez por dia por objeto.", "truque": true},
    {"nome": "Reparar construto", "custo": 1, "dados": "2d8", "repetivel": false, "descricao": "Em vez disso, cura 2d8 PV de 1 construto."},
    {"nome": "+1d8 no reparo", "custo": 2, "dados": "1d8", "repetivel": true, "descricao": "Exige a melhoria Reparar construto."},
    {"nome": "Objeto maior", "custo": 2, "dados": "", "repetivel": true, "descricao": "+1 categoria de tamanho."},
    {"nome": "Preço ×10", "custo": 3, "dados": "", "repetivel": true, "descricao": "T$ 25 vira 250, depois 2.500 e assim por diante."},
    {"nome": "Restaurar objeto", "custo": 5, "dados": "", "repetivel": false, "descricao": "Em vez disso, cura todos os PV de 1 objeto mundano que não tenha sido totalmente destruído, nos limites de tamanho e preço. Requer 3º círculo."},
    {"nome": "Restaurar item mágico", "custo": 9, "dados": "", "repetivel": false, "descricao": "Como a anterior, também para itens mágicos. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Visão Mística", "resumo": "Seus olhos enxergam auras mágicas em alcance médio.", "description": "1º círculo. Padrão, pessoal, cena.\nVocê recebe todas as informações das auras, sem gastar ações. Com uma ação de movimento, descobre se uma criatura em alcance médio lança magias e a aura do círculo mais alto dela.", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/olhos.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 1, "tipo": "universal", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Visão no escuro", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Um dia", "custo": 2, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Ver o invisível", "custo": 2, "dados": "", "repetivel": false, "descricao": "Criaturas e objetos invisíveis aparecem translúcidos."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Vitalidade Fantasma", "resumo": "Você suga a terra e recebe 2d10 PV temporários.", "description": "1º círculo. Padrão, pessoal.\nEles somem no fim da cena.", "expression": "2d10", "danos": null, "mp_cost": 1, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/cura-verde.webp", "sprite_mode": "quadrado", "sprite_frames": 15, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d10", "custo": 2, "dados": "1d10", "repetivel": true, "descricao": "Aumenta os PV temporários, ou o dano, se houver."},
    {"nome": "Sugar os vivos", "custo": 5, "dados": "1d10", "repetivel": false, "descricao": "Em vez disso, criaturas vivas a até 6 m sofrem 1d10 de trevas (Fortitude, metade), e você recebe a soma do dano em PV temporários. Requer 2º círculo.", "area": {"kind": "esfera", "size": 4, "sprite_mode": "geral"}, "dados_base": "", "danos": [{"dados": "1d10", "tipo": "trevas"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Voz da Razão", "resumo": "+5 em Conhecimento, Diplomacia e Intimidação.", "description": "1º círculo. Padrão, pessoal, cena.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 1, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/palavra.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Bônus de +10", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 2º círculo."},
    {"nome": "Interrogar", "custo": 2, "dados": "", "repetivel": false, "descricao": "+5 em Intuição e em Investigação para interrogar. Só devotos de Tanna-Toh."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Área Escorregadia", "resumo": "Deixa o chão ou um objeto escorregadio: Reflexos ou cai.", "description": "1º círculo. Padrão, alcance curto, quadrado de 3 m ou 1 objeto, cena. Reflexos (veja texto).\nQuem está na área passa em Reflexos ou cai. Depois, mover-se por ela pede Acrobacia (CD 10). Se lançada num objeto, quem o segura testa Reflexos a cada uso para não o derrubar.", "expression": null, "danos": null, "mp_cost": 1, "color": "#a07a3c", "area_kind": "quadrado", "area_size": 2, "sprite_url": "/sprites/magias/graxa.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "quadrado de 3 m ou 1 objeto", "duracao": "cena", "resistencia": "Reflexos (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 quadrado de 1,5 m", "custo": 1, "dados": "", "repetivel": true, "descricao": "Aumenta a área (ajuste o tamanho na barra do mapa)."},
    {"nome": "Acrobacia CD 15", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Acrobacia CD 20", "custo": 5, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aliado Animal", "resumo": "Um animal prestativo vira seu parceiro veterano por 1 dia.", "description": "2º círculo. Padrão, alcance curto, 1 animal prestativo, 1 dia.\nVocê cria um vínculo mental com um animal que já seja prestativo. Ele obedece mesmo sob risco e funciona como parceiro veterano: ajudante, combatente, fortão, guardião, montaria ou perseguidor.", "expression": null, "danos": null, "mp_cost": 3, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-lobo.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 animal prestativo", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mensageiro", "custo": 1, "dados": "", "repetivel": false, "descricao": "1 animal Minúsculo, 1 semana: vai até um lugar indicado levando algo e espera quem você escolheu."},
    {"nome": "Parceiro mestre", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Dois animais", "custo": 12, "dados": "", "repetivel": false, "descricao": "Dois parceiros de tipos diferentes, dentro do seu limite de parceiros. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Amarras Etéreas", "resumo": "Três laços de energia agarram o alvo.", "description": "2º círculo. Padrão, alcance médio, 1 criatura, cena. Reflexos anula.\nO alvo fica agarrado por três laços, que prendem até criaturas incorpóreas. Com uma ação padrão e Atletismo, ele destrói um laço, mais um para cada 5 pontos acima da CD. Cada laço tem Defesa 10, 10 PV, RD 5 e imunidade a dano mágico. Sem laços, a magia acaba.", "expression": null, "danos": null, "mp_cost": 3, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Reflexos anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "+1 laço", "custo": 2, "dados": "", "repetivel": true, "descricao": "Mais um laço num alvo. Limite: seu círculo máximo."},
    {"nome": "Laços explosivos", "custo": 3, "dados": "", "repetivel": false, "descricao": "Cada laço cai com um único acerto, mas causa 1d8+1 de essência em quem está preso (role à parte). Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aparência Perfeita", "resumo": "Beleza ideal: Carisma 5 ou +2, e +5 em Diplomacia e Enganação.", "description": "2º círculo. Padrão, pessoal, cena.\nSe seu Carisma já é 5 ou mais, recebe +2; se não, passa a 5. Você também recebe +5 em Diplomacia e Enganação. Não dá PV nem PM. No fim da cena, pode pagar os PM de novo, como ação livre, para mantê-la. Quem vê a mudança tende a desconfiar.", "expression": null, "danos": null, "mp_cost": 3, "color": "#ff8fc7", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/brilho.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Outro humanoide", "custo": 1, "dados": "", "repetivel": false, "descricao": "Toque, 1 humanoide.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Augúrio", "resumo": "Pergunte se uma ação da próxima hora trará bem ou mal.", "description": "2º círculo. Ação completa, pessoal.\nO mestre rola 1d6 em segredo. Com 2 a 6, você ouve \"felicidade\", \"miséria\", \"felicidade e miséria\" ou \"nada\". Com 1, a magia falha e a resposta é \"nada\", sem que você saiba da falha. Repetir a pergunta dá sempre a primeira resposta.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dado.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "adivinhação", "execucao": "completa", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Consultar a divindade", "custo": 3, "dados": "", "repetivel": false, "descricao": "1 minuto: uma pergunta sobre algo até 1 dia no futuro. A resposta vem como pista, frase ou enigma. Requer 3º círculo."},
    {"nome": "Perguntas de sim ou não", "custo": 7, "dados": "", "repetivel": false, "descricao": "10 minutos de execução, 1 minuto de duração: uma pergunta por rodada, respondida com \"sim\", \"não\" ou \"não sei\". Requer 4º círculo."},
    {"nome": "Falha 1 em 12", "custo": 7, "dados": "", "repetivel": false, "descricao": "O mestre rola 1d12."},
    {"nome": "Falha 1 em 20", "custo": 12, "dados": "", "repetivel": false, "descricao": "O mestre rola 1d20."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aura de Morte", "resumo": "Frio necrótico: todos em 6 m perdem 2d8 PV, e você, 1d6.", "description": "2º círculo. Padrão, pessoal, esfera com 6 m de raio, cena.\nOcorre ao lançar e no início de cada turno seu. É perda de vida, não dano. Role seu 1d6 à parte.", "expression": "2d8", "danos": null, "mp_cost": 3, "color": "#4b2a66", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/aura-sombria.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 6 m de raio", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "+1d8 de perda", "custo": 1, "dados": "1d8", "repetivel": true, "descricao": "Só para as outras criaturas. Limite de dados: seu círculo máximo. Requer 3º círculo."},
    {"nome": "Impede cura", "custo": 3, "dados": "", "repetivel": false, "descricao": "Fortitude ou a criatura não recupera PV por 1 rodada. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Camuflagem Ilusória", "resumo": "A imagem do alvo fica borrada: camuflagem leve.", "description": "2º círculo. Padrão, toque, 1 criatura, cena.\nQuem ataca o alvo o enxerga como através da água.", "expression": null, "danos": null, "mp_cost": 3, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/ilusao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mais distorção", "custo": 3, "dados": "", "repetivel": false, "descricao": "Sustentada: a chance de falha dos ataques passa a 50%."},
    {"nome": "Criaturas escolhidas", "custo": 7, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 4º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Condição", "resumo": "Saiba a posição, os PV e as condições de até 5 criaturas.", "description": "2º círculo. Padrão, alcance curto, até 5 criaturas, cena.\nVocê acompanha o estado dos alvos a qualquer distância, enquanto viverem e estiverem no mesmo plano.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-saude.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "curto", "alvo": "até 5 criaturas", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Um dia", "custo": 1, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Conjurar Armadilha", "resumo": "Cria no terreno uma armadilha de caçador à sua escolha.", "description": "2º círculo. Ação completa, alcance curto, 1 armadilha conjurada, permanente.\nSegue as regras de armadilhas, mas a CD para achar e resistir é a da magia. Pode ser superada por meios comuns e só funciona uma vez.", "expression": null, "danos": null, "mp_cost": 3, "color": "#a07a3c", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/runas.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "transmutação", "execucao": "completa", "alcance": "curto", "alvo": "1 armadilha conjurada", "duracao": "permanente", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Usar seus poderes", "custo": 1, "dados": "", "repetivel": false, "descricao": "Seus poderes de armadilha valem para ela."},
    {"nome": "Movimento", "custo": 1, "dados": "", "repetivel": false, "descricao": "Execução passa a ser de movimento. Só armadilheiros mestres e caçadores."},
    {"nome": "Poupar aliados", "custo": 3, "dados": "", "repetivel": false, "descricao": "Escolha quem não é afetado. Requer 2º círculo."},
    {"nome": "Armadilha de mestre", "custo": 4, "dados": "", "repetivel": false, "descricao": "Em vez disso, uma das suas armadilhas de armadilheiro mestre. Só armadilheiros mestres."},
    {"nome": "Sob os pés", "custo": 5, "dados": "", "repetivel": false, "descricao": "Execução padrão; pode surgir onde há uma criatura e dispara na hora. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar Fogo", "resumo": "Crie, mova ou apague chamas, ou incendeie armas e objetos.", "description": "2º círculo. Padrão, alcance curto, cena.\nEscolha:\nChamejar: as armas escolhidas causam +1d6 de fogo.\nEsquentar: 1 objeto sofre 1d6 de fogo por rodada e queima igual quem o segura ou veste; resfriar gasta uma ação completa.\nExtinguir: apaga uma chama até Grande e deixa fumaça num raio de 3 m (camuflagem leve).\nModelar: com uma ação livre por rodada, move uma chama até Grande por 9 m; 2d6 de fogo em quem ela atravessar, uma vez por rodada.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/explosao-fogo.webp", "sprite_mode": "quadrado", "sprite_frames": 24, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "veja texto", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Labaredas", "custo": 1, "dados": "4d6", "repetivel": false, "descricao": "Em vez disso, sustentada: por rodada, com uma ação de movimento, a chama atinge 1 alvo em alcance curto. 4d6 de fogo, Reflexos reduz à metade.", "danos": [{"dados": "4d6", "tipo": "fogo"}]},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Não vale para Chamejar.", "danos": [{"dados": "1d6", "tipo": "fogo"}]},
    {"nome": "Apagar criatura de fogo", "custo": 3, "dados": "", "repetivel": false, "descricao": "1 criatura de fogo, lava ou magma: Fortitude ou cai a 0 PV; se passar, sofre 5d6."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar Madeira", "resumo": "Fortaleça, molde, repila ou estrague um objeto de madeira.", "description": "2º círculo. Padrão, alcance médio, 1 objeto de madeira Grande ou menor, cena.\nObjeto Grande ou menor. Se for de alguém contra a vontade, Vontade anula. Escolha:\nFortalecer: arma com +1 passo de dano, escudo com +2 na Defesa; +5 de RD e o dobro de PV.\nModelar: muda a forma, sem mecanismos complexos nem itens de consumo.\nRepelir: o objeto não atinge você; portas se abrem à sua chegada.\nRetorcer: porta emperra (Força CD 25), arma ou item dá –5 em perícias, escudo perde o bônus, barco afunda até o fim da cena.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/folhas.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "médio", "alvo": "1 objeto de madeira Grande ou menor", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Virar árvore", "custo": 1, "dados": "", "repetivel": false, "descricao": "Pessoal, 1 dia: você vira uma árvore Grande e percebe tudo ao redor. Sobrevivência CD 30 descobre. Um ataque encerra a magia.", "alvo": "voce"},
    {"nome": "Vegetação cortante", "custo": 3, "dados": "", "repetivel": false, "descricao": "Quadrado de 9 m, cena: terreno difícil que causa 1d6 de corte a cada 1,5 m andado.", "area": {"kind": "quadrado", "size": 6, "sprite_mode": "geral"}},
    {"nome": "Objeto Enorme", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Objeto Colossal", "custo": 12, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Couraça de Allihanna", "resumo": "Armadura vira casca de árvore: +2 na Defesa.", "description": "2º círculo. Padrão, toque, 1 armadura ou vestuário, cena.\nNuma roupa, dá +2 sem acumular com armadura. Conta como bônus de encanto e só pode ser lançada em terreno natural. Dahllan têm 1 PM para gastar em melhorias.", "expression": null, "danos": null, "mp_cost": 3, "color": "#5fae4a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-folha.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 armadura ou vestuário", "duracao": "cena", "resistencia": null, "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Defesa +1", "custo": 1, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Magias naturais", "custo": 2, "dados": "", "repetivel": false, "descricao": "Suas magias de evocação e transmutação custam –1 PM."},
    {"nome": "Folhagem", "custo": 2, "dados": "", "repetivel": false, "descricao": "+5 em Furtividade, e você se esconde mesmo sem cobertura."},
    {"nome": "Resistências também", "custo": 2, "dados": "", "repetivel": false, "descricao": "O mesmo bônus em testes de resistência. Requer 3º círculo."},
    {"nome": "Esporos", "custo": 3, "dados": "", "repetivel": false, "descricao": "Quem atacar você corpo a corpo testa Fortitude: se falhar, paralisado por 1 rodada (uma vez por cena) e lento; se passar, lento por 1 rodada. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Crânio Voador de Vladislav", "resumo": "Crânio de trevas: 4d8+4 e deixa abalado quem está perto.", "description": "2º círculo. Padrão, alcance médio, 1 criatura. Fortitude parcial.\nO alvo e os inimigos a até 3 m dele ficam abalados; quem já estava fica apavorado por 1d4 rodadas. O alvo que passa sofre metade e evita a condição. Os demais também fazem o teste contra ela.", "expression": "4d8+4", "danos": [{"dados": "4d8+4", "tipo": "trevas"}], "mp_cost": 3, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-caveira.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": "/sprites/projeteis/raio-purpura.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+1 de dano", "custo": 2, "dados": "1d8+1", "repetivel": true, "danos": [{"dados": "1d8+1", "tipo": "trevas"}]},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Círculo da Justiça", "resumo": "Ninguém mente na área e truques ficam difíceis (–10).", "description": "2º círculo. Ação completa, alcance curto, esfera com 9 m de raio, 1 dia. Vontade parcial.\nNa área, –10 em Acrobacia, Enganação, Furtividade e Ladinagem, e ninguém mente de propósito (mas pode ser evasivo). Quem passa sofre só –5 e pode mentir.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2c230", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/magias/guardioes.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "abjuração", "execucao": "completa", "alcance": "curto", "alvo": "esfera com 9 m de raio", "duracao": "1 dia", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Revelar invisíveis", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, padrão, pessoal, cena: criaturas e objetos invisíveis em alcance curto de você ficam visíveis.", "area": null},
    {"nome": "Penalidades maiores", "custo": 3, "dados": "", "repetivel": false, "descricao": "–20 para quem falha e –10 para quem passa. Requer 4º círculo."},
    {"nome": "Permanente", "custo": 7, "dados": "", "repetivel": false, "descricao": "Componente: balança de prata (T$ 5.000)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Desafio Corajoso", "resumo": "Inimigos perto do alvo só conseguem atacar ele.", "description": "2º círculo. Padrão, alcance curto, 1 criatura voluntária, sustentada. Vontade anula.\nQuem começa o turno a até 9 m do alvo testa Vontade; se falhar, suas ações hostis no turno têm de ser contra ele.", "expression": null, "danos": null, "mp_cost": 3, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-mira.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura voluntária", "duracao": "sustentada", "resistencia": "Vontade anula", "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Criatura ou objeto", "custo": 3, "dados": "", "repetivel": false, "descricao": "O alvo pode ser qualquer criatura ou um objeto. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Desespero Esmagador", "resumo": "Tristeza em cone: humanoides ficam fracos e frustrados.", "description": "2º círculo. Padrão, pessoal, cone de 6 m. Vontade parcial.\nAs condições duram até o fim da cena, ou 1 rodada para quem passar.", "expression": null, "danos": null, "mp_cost": 3, "color": "#7a6cff", "area_kind": "cone", "area_size": 4, "sprite_url": "/sprites/magias/cone-energia.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 6 m", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Debilitado e esmorecido", "custo": 2, "dados": "", "repetivel": false, "descricao": "No lugar de fraco e frustrado."},
    {"nome": "Qualquer criatura", "custo": 3, "dados": "", "repetivel": false},
    {"nome": "Aos prantos", "custo": 3, "dados": "", "repetivel": false, "descricao": "Quem falha também fica pasmo por 1 rodada, uma vez por cena. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Desfazer Engenhoca", "resumo": "Encerra efeitos de engenhocas numa área ou alvo.", "description": "2º círculo. Padrão, alcance médio, esfera com 3 m de raio ou 1 criatura ou engenhoca.\nEm criatura ou área, faça Misticismo: acaba com os efeitos de CD até o resultado. Direto numa engenhoca, a CD para ativá-la sobe 10 na cena. Num construto, é contra a Vontade dele: se vencer, ele também fica fraco e vulnerável. Efeitos instantâneos não são afetados.", "expression": null, "danos": null, "mp_cost": 3, "color": "#c9a27a", "area_kind": "esfera", "area_size": 2, "sprite_url": "/sprites/magias/antimagia.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "médio", "alvo": "esfera com 3 m de raio ou 1 criatura ou engenhoca", "duracao": "instantânea", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Um alvo", "custo": 0, "dados": "", "repetivel": false, "descricao": "1 criatura ou engenhoca, em vez da área.", "area": null},
    {"nome": "Já vi essa", "custo": 2, "dados": "", "repetivel": false, "descricao": "+5 no teste por vez que viu a engenhoca ser usada na cena."},
    {"nome": "Ignorar engenhocas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Nenhum efeito ativo de engenhoca atrapalha a magia."},
    {"nome": "Disjunção", "custo": 12, "dados": "", "repetivel": false, "descricao": "9 m de raio: todos os efeitos acabam e as engenhocas, menos as suas, enguiçam pela cena (Vontade de quem as carrega evita). Requer 5º círculo.", "area": {"kind": "esfera", "size": 6}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Enxame de Pestes", "resumo": "Um enxame causa 2d12 de corte em quem estiver no espaço dele.", "description": "2º círculo. Ação completa, alcance médio, 1 enxame Médio (quadrado de 1,5 m), sustentada. Fortitude reduz à metade.\nO enxame divide espaço com criaturas e fere no fim dos seus turnos. Uma ação de movimento o leva até 12 m.", "expression": "2d12", "danos": [{"dados": "2d12", "tipo": "corte"}], "mp_cost": 3, "color": "#8a6d3b", "area_kind": "quadrado", "area_size": 1, "sprite_url": "/sprites/magias/icone-vespas.webp", "sprite_mode": "geral", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "convocação", "execucao": "completa", "alcance": "médio", "alvo": "1 enxame Médio (quadrado de 1,5 m)", "duracao": "sustentada", "resistencia": "Fortitude reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d12 de dano", "custo": 2, "dados": "1d12", "repetivel": true},
    {"nome": "Criaturas maiores", "custo": 3, "dados": "", "repetivel": false, "descricao": "3d12 de corte, impacto ou perfuração (Reflexos reduz à metade).", "dados_base": "3d12"},
    {"nome": "+1 enxame", "custo": 5, "dados": "", "repetivel": true, "descricao": "Não ocupam o mesmo espaço. Requer 3º círculo."},
    {"nome": "Enxame elemental", "custo": 7, "dados": "", "repetivel": false, "descricao": "5d12 de ácido, eletricidade, fogo ou frio (Reflexos reduz à metade). Requer 4º círculo.", "dados_base": "5d12"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Esculpir Sons", "resumo": "Silencia ou transforma os sons do alvo.", "description": "2º círculo. Padrão, alcance médio, 1 criatura ou objeto, cena. Vontade anula.\nNão cria sons, só esconde ou altera os que existem, e nunca em algo que você não conheça. A escolha não muda depois. Um conjurador com a voz muito alterada não lança magias.", "expression": null, "danos": null, "mp_cost": 3, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/silencio.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura ou objeto", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true, "descricao": "Todos com a mesma alteração."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Flecha Ácida", "resumo": "Projétil de ácido: 4d6, e mais 2d6 por dois turnos.", "description": "2º círculo. Padrão, alcance médio, 1 criatura ou objeto. Reflexos parcial.\nQuem falha fica coberto de muco e sofre 2d6 de ácido no início dos dois próximos turnos (role à parte). Num objeto solto, o dano dobra e ignora RD.", "expression": "4d6", "danos": [{"dados": "4d6", "tipo": "ácido"}], "mp_cost": 3, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/veneno.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": "/sprites/projeteis/dardo-verde.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura ou objeto", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Corroer armadura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Armadura ou escudo do alvo coberto pelo muco perde 1 na Defesa até ser consertado."},
    {"nome": "Mais –1 na Defesa", "custo": 2, "dados": "", "repetivel": true, "descricao": "Aumenta a corrosão da melhoria anterior."},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Também +1d6 no dano por rodada."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Físico Divino", "resumo": "O alvo recebe +2 em Força, Destreza ou Constituição.", "description": "2º círculo. Padrão, toque, 1 criatura, cena.\nVocê escolhe o atributo. Não dá PV nem PM.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-punho.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criaturas escolhidas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Alcance curto.", "alvo": "varios"},
    {"nome": "+2 nos três", "custo": 3, "dados": "", "repetivel": false, "descricao": "+2 em Força, Destreza e Constituição. Requer 3º círculo."},
    {"nome": "+4 no escolhido", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "+4 nos três", "custo": 12, "dados": "", "repetivel": false, "descricao": "Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Globo da Verdade de Gwen", "resumo": "Um globo mostra a todos uma cena vista na última semana.", "description": "2º círculo. Padrão, alcance curto, 1 globo, cena.\nA cena é de algo que você viu, ou que viu uma criatura tocada ao lançar (faça uma pergunta; Vontade dela anula). O globo tem 50 cm e flutua.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/orbe-de-luz.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "curto", "alvo": "1 globo", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Até um mês atrás", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Até um ano atrás", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Tocar um cadáver", "custo": 2, "dados": "", "repetivel": false, "descricao": "Mostra a última cena que ele viu."},
    {"nome": "Dez globos", "custo": 4, "dados": "", "repetivel": false, "descricao": "Alcance longo, todos com a mesma cena."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Invisibilidade", "resumo": "Você some por 1 rodada, até fazer uma ação hostil.", "description": "2º círculo. Ação livre, pessoal, 1 rodada.\nCamuflagem total e +10 em Furtividade contra ouvir. Quem não percebe você fica desprevenido contra seus ataques. Objetos que você pega somem; os que solta reaparecem. Luz nunca fica invisível.", "expression": null, "danos": null, "mp_cost": 3, "color": "#c9d6e8", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fumaca.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "ilusão", "execucao": "livre", "alcance": "pessoal", "alvo": "você", "duracao": "1 rodada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criatura ou objeto", "custo": 1, "dados": "", "repetivel": false, "descricao": "Padrão, toque, 1 criatura ou objeto até Grande.", "alvo": "alvo"},
    {"nome": "Até o fim da cena", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Esfera de 3 m", "custo": 3, "dados": "", "repetivel": false, "descricao": "Sustentada: esconde o alvo e quem estiver a até 3 m dele. Não combina com outras melhorias. Requer 3º círculo."},
    {"nome": "Atacar sem aparecer", "custo": 7, "dados": "", "repetivel": false, "descricao": "Padrão, toque, 1 criatura: ações hostis não encerram a magia. Requer 4º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Ligação Telepática", "resumo": "Duas criaturas voluntárias conversam pela mente por 1 dia.", "description": "2º círculo. Padrão, toque, 2 criaturas voluntárias, 1 dia.\nVale para criaturas com Inteligência –3 ou mais (você pode ser uma), em qualquer idioma e distância, no mesmo mundo.", "expression": null, "danos": null, "mp_cost": 3, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/energia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "adivinhação", "execucao": "padrão", "alcance": "toque", "alvo": "2 criaturas voluntárias", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Sentidos emprestados", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez disso, 1 criatura: com uma ação de movimento, você vê e ouve por ela. Se ela não quiser, Vontade bloqueia por 1 hora. Requer 3º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Localização", "resumo": "Aponta onde está uma criatura ou objeto a até 90 m.", "description": "2º círculo. Padrão, pessoal, esfera com 90 m de raio, cena.\nVocê sente a direção e a distância do mais próximo do tipo pensado (\"um elfo\", \"algo de metal\"). Algo único exige uma imagem mental fiel, ou a magia falha. Uma camada fina de chumbo a bloqueia.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/detectar.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 90 m de raio", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Bússola", "custo": 0, "dados": "", "repetivel": false, "descricao": "Você sabe onde é o norte e tem +5 em Sobrevivência para se orientar.", "truque": true},
    {"nome": "Alcance ×10", "custo": 5, "dados": "", "repetivel": true, "descricao": "90 m vira 900 m, depois 9 km e assim por diante."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Mapear", "resumo": "Desenha um mapa da região ou do andar onde você está.", "description": "2º círculo. Padrão, toque, superfície ou objeto plano, como uma mesa ou papel, cena.\nUma fagulha queima o mapa numa superfície. Se você conhece o lugar, ele sai completo; se não, sai um esboço com um ponto de referência e um lugar de interesse. Cobre até 10 km de lado.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/compreensao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "adivinhação", "execucao": "padrão", "alcance": "toque", "alvo": "superfície ou objeto plano, como uma mesa ou papel", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Achar o caminho", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez disso, por 1 hora, 1 criatura sabe a rota mais direta para entrar ou sair de um lugar."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Marca da Obediência", "resumo": "O alvo é marcado e precisa seguir uma ordem.", "description": "2º círculo. Padrão, toque, 1 criatura, cena. Vontade anula.\nA ordem precisa ser específica e não suicida (\"siga-me\", \"não saia desta sala\"), e ele gasta o turno todo nela. A cada rodada, refaz o teste; se passar, a magia acaba.", "expression": null, "danos": null, "mp_cost": 3, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-olho-mau.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "universal", "escola": "encantamento", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Um dia", "custo": 3, "dados": "", "repetivel": false, "descricao": "Fora de combate, só refaz o teste a cada hora. Requer 3º círculo."},
    {"nome": "Marca dolorosa", "custo": 3, "dados": "", "repetivel": false, "descricao": "Cada teste que falha causa 3d6 psíquico (role à parte). Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Miasma Mefítico", "resumo": "Nuvem tóxica: 5d6 de ácido e enjoo.", "description": "2º círculo. Padrão, alcance médio, nuvem com 6 m de raio. Fortitude (veja texto).\nQuem falha fica enjoado por 1 rodada. Quem passa sofre metade e não enjoa.", "expression": "5d6", "danos": [{"dados": "5d6", "tipo": "ácido"}], "mp_cost": 3, "color": "#8fd14f", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/nevoa-verde.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "médio", "alvo": "nuvem com 6 m de raio", "duracao": "instantânea", "resistencia": "Fortitude (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Ceifar", "custo": 0, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura com 0 PV ou menos: Fortitude ou morre, e a CD das suas magias sobe 2 por um dia. Se passar, fica imune a isso por um dia. Componente: pó de ônix (T$ 10).", "truque": true, "area": null, "dados_base": ""},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true},
    {"nome": "Dano de trevas", "custo": 3, "dados": "", "repetivel": false, "descricao": "O dano passa a ser de trevas."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Montaria Arcana", "resumo": "Um cavalo de guerra de sombra e fumaça por 1 dia.", "description": "2º círculo. Padrão, alcance curto, criatura conjurada, 1 dia.\nParceiro montaria veterano que ignora terreno difícil. Você usa Misticismo no lugar de Cavalgar com ele, como se fosse treinado.", "expression": null, "danos": null, "mp_cost": 3, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/conjuracao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": {"nome": "Montaria Arcana", "quantidade": 1, "tamanho": 2, "imagem": null, "cor": null}, "circulo": 2, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "criatura conjurada", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Assustadora", "custo": 1, "dados": "", "repetivel": false, "descricao": "Animais em alcance curto dela testam Vontade: se falharem, apavorados por 1d4 rodadas e depois abalados; se passarem, só abalados."},
    {"nome": "Permanente", "custo": 3, "dados": "", "repetivel": false, "descricao": "Você fica com –3 PM."},
    {"nome": "Maior", "custo": 3, "dados": "", "repetivel": true, "descricao": "+1 categoria de tamanho: leva duas criaturas se Enorme ou seis se Colossal (ajuste o tamanho do token)."},
    {"nome": "Parceiro mestre", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Máquina de Combate", "resumo": "Sobrecarrega um construto: +5 em Atletismo e Luta.", "description": "2º círculo. Padrão, toque, 1 construto, cena.\nEle perde 1d4 PV no fim de cada turno em que fizer uma ação padrão.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/engenho.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "toque", "alvo": "1 construto", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "+1d6 corpo a corpo", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "+2 na Defesa", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Mais +1 na Defesa", "custo": 2, "dados": "", "repetivel": true, "descricao": "Exige a melhoria anterior."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Oração", "resumo": "Aliados com +2 e inimigos com –2 em perícias e dano.", "description": "2º círculo. Padrão, alcance curto, todas as criaturas (veja texto), sustentada.\nVale para você e todos no alcance, e soma com outras magias. Componente: T$ 20 em incensos ou oferendas por PM gasto.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/bencao.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "todas as criaturas (veja texto)", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 nos bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "–1 nas penalidades", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Alcance médio", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Até o fim da cena", "custo": 12, "dados": "", "repetivel": false, "descricao": "Deixa de ser sustentada. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Piscar", "resumo": "Você oscila entre dois planos: 50% de chance de nada afetar você.", "description": "2º círculo. Padrão, pessoal, cena.\nVale para ataques e habilidades de outros, até os benéficos. Você tem +2 em ataques, mas 25% de chance de seus próprios ataques e habilidades não afetarem os outros. Alcança criaturas etéreas com as mesmas chances.", "expression": null, "danos": null, "mp_cost": 3, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/teletransporte.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura voluntária. Requer 3º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Poção Explosiva", "resumo": "Uma poção vira bomba: 2d6 por círculo da magia dela.", "description": "2º círculo. Padrão, alcance curto, 1 poção, cena. Reflexos evita (se carregada).\nAlvo, área e resistência continuam os da poção. Quem a bebe sofre o dano máximo, sem teste. Se a poção estiver com alguém, Reflexos evita. Notar a troca pede Misticismo ou Ofício (alquimista) CD 25. A rolagem é de uma poção de 1º círculo.", "expression": "2d6", "danos": [{"dados": "2d6", "tipo": "essência"}], "mp_cost": 3, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/erupcao.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "curto", "alvo": "1 poção", "duracao": "cena", "resistencia": "Reflexos evita (se carregada)", "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Círculo acima do 1º", "custo": 0, "dados": "2d6", "repetivel": true, "descricao": "Use uma vez por círculo a mais.", "danos": [{"dados": "2d6", "tipo": "essência"}]},
    {"nome": "Palavra-chave", "custo": 5, "dados": "", "repetivel": false, "descricao": "Explode quando alguém em alcance curto a disser. Requer 3º círculo."},
    {"nome": "Todas em 9 m", "custo": 7, "dados": "", "repetivel": false, "descricao": "Afeta até as poções carregadas por outros. Requer 4º círculo.", "area": {"kind": "esfera", "size": 6, "sprite_mode": "geral"}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Punição do Profano", "resumo": "Brado de fé: 6d8 em devotos de deuses opostos.", "description": "2º círculo. Padrão, alcance curto, 1 humanoide. Vontade reduz à metade.\nAfeta por inteiro devotos de deuses da energia oposta à do seu (positiva ou negativa). Os demais sofrem metade. Celestiais contam como energia positiva, abissais como negativa e suraggel conforme a herança.", "expression": "6d8", "danos": [{"dados": "6d8", "tipo": "impacto"}], "mp_cost": 3, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/golpe-divino.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "instantânea", "resistencia": "Vontade reduz à metade", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Espírito ou morto-vivo", "custo": 1, "dados": "", "repetivel": false, "descricao": "Muda o alvo."},
    {"nome": "+2d8 de dano", "custo": 2, "dados": "2d8", "repetivel": true},
    {"nome": "Qualquer criatura", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Criaturas escolhidas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Purificação", "resumo": "Remove uma condição ruim do alvo.", "description": "2º círculo. Padrão, toque, 1 criatura.\nEscolha uma: abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo ou surdo.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/cura-mar.webp", "sprite_mode": "quadrado", "sprite_frames": 21, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Curar veneno", "custo": 2, "dados": "", "repetivel": false, "descricao": "Recupera todos os PV perdidos por veneno."},
    {"nome": "Todas as condições", "custo": 2, "dados": "", "repetivel": false, "descricao": "Remove todas as da lista."},
    {"nome": "Soltar item amaldiçoado", "custo": 3, "dados": "", "repetivel": false, "descricao": "O item continua amaldiçoado."},
    {"nome": "Dissipar", "custo": 7, "dados": "", "repetivel": false, "descricao": "Encerra encantamentos, necromancias e transmutações ruins no alvo. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Raio Solar", "resumo": "Linha de luz: 4d8 e ofusca.", "description": "2º círculo. Padrão, pessoal, linha de 30 m. Reflexos (veja texto).\nMortos-vivos sofrem 4d12. Quem falha fica ofuscado por 1 rodada; quem passa sofre metade e não fica.", "expression": "4d8", "danos": [{"dados": "4d8", "tipo": "luz"}], "mp_cost": 3, "color": "#ffe27a", "area_kind": "linha", "area_size": 20, "sprite_url": "/sprites/magias/clarao.webp", "sprite_mode": "quadrado", "sprite_frames": 15, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "linha de 30 m", "duracao": "instantânea", "resistencia": "Reflexos (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Facho de luz", "custo": 0, "dados": "", "repetivel": false, "descricao": "Só ilumina a linha pela cena; uma vez por rodada, muda de direção com uma ação livre.", "truque": true, "dados_base": ""},
    {"nome": "Contra mortos-vivos", "custo": 0, "dados": "", "repetivel": false, "descricao": "Rola 4d12 no lugar de 4d8.", "dados_base": "4d12"},
    {"nome": "+1d8 de dano ou cura", "custo": 2, "dados": "1d8", "repetivel": true, "descricao": "Contra mortos-vivos é +1d12: role à parte."},
    {"nome": "Curar aliados", "custo": 3, "dados": "", "repetivel": false, "descricao": "Criaturas vivas à sua escolha na área curam 4d8 PV em vez de sofrer dano."},
    {"nome": "Cegar", "custo": 3, "dados": "", "repetivel": false, "descricao": "Quem falha fica cego por 1d4 rodadas."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Relâmpago", "resumo": "Raio em linha: 6d6 de eletricidade.", "description": "2º círculo. Padrão, pessoal, linha de 30 m. Reflexos reduz à metade.\nAtinge todas as criaturas e objetos soltos na linha.", "expression": "6d6", "danos": [{"dados": "6d6", "tipo": "eletricidade"}], "mp_cost": 3, "color": "#4aa8ff", "area_kind": "linha", "area_size": 20, "sprite_url": "/sprites/magias/eletricidade.webp", "sprite_mode": "quadrado", "sprite_frames": 15, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "linha de 30 m", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true},
    {"nome": "Um raio por alvo", "custo": 3, "dados": "", "repetivel": false, "descricao": "Alcance médio: atinge só as criaturas escolhidas. Requer 3º círculo.", "area": null, "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Rogar Maldição", "resumo": "Amaldiçoa o alvo: emudece, adoece, enfraquece ou tira um sentido.", "description": "2º círculo. Padrão, alcance curto, 1 criatura, sustentada. Fortitude anula.\nEscolha uma:\nDebilidade: fica esmorecido, sem se comunicar nem lançar magias, mas reconhece aliados.\nDoença: contrai na hora uma doença à sua escolha (a magia vira instantânea).\nFraqueza: fica debilitado e lento.\nIsolamento: perde um sentido. Visão deixa cego; audição, surdo; tato, caído sem poder levantar; olfato ou paladar tiram o faro.\nVocê pode inventar outra maldição, se o mestre aceitar.", "expression": null, "danos": null, "mp_cost": 3, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/maldicao.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "sustentada", "resistencia": "Fortitude anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 efeito", "custo": 3, "dados": "", "repetivel": true, "descricao": "Requer 3º círculo."},
    {"nome": "Permanente", "custo": 7, "dados": "", "repetivel": false, "descricao": "Quem passa ainda sofre os efeitos por 1 rodada. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Runa de Proteção", "resumo": "Runa escondida que explode quando alguém entra na área.", "description": "2º círculo. 1 hora, toque, uma área de 6 m de raio, permanente até ser descarregada. Reflexos reduz à metade (veja texto).\nCausa 6d6 em todos a até 6 m. Quem ativa não tem defesa; os demais testam Reflexos para metade. Ao lançar, escolha ácido, eletricidade, fogo, frio, luz ou trevas, e se quiser uma condição de ativação ou uma palavra que a desarme. Achar pede Investigação; desarmar, Ladinagem. Componente: pó de diamante (T$ 200).", "expression": "6d6", "danos": null, "mp_cost": 3, "color": "#f07c1a", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/selo.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "universal", "escola": "abjuração", "execucao": "1 hora", "alcance": "toque", "alvo": "uma área de 6 m de raio", "duracao": "permanente até ser descarregada", "resistencia": "Reflexos reduz à metade (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 1, "dados": "2d6", "repetivel": true},
    {"nome": "Runa no corpo", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, em você: guarda uma magia de 1º círculo de ação padrão ou menor e uma condição. Quando ela ocorrer, você lança a magia como reação. Só uma runa por vez.", "area": null, "alvo": "voce", "dados_base": ""},
    {"nome": "Runa no corpo, 2º círculo", "custo": 3, "dados": "", "repetivel": false, "descricao": "Como a anterior, com magia de até 2º círculo. Requer 3º círculo.", "area": null, "alvo": "voce", "dados_base": ""},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Servos Invisíveis", "resumo": "Até três ajudantes invisíveis para tarefas simples.", "description": "2º círculo. Padrão, alcance longo, criaturas conjuradas, cena.\nEles limpam, carregam, colhem e montam acampamento. Gastar um servo dá +2 num teste de perícia (não em ataque ou resistência; não acumula). Não lutam e são destruídos por qualquer dano ou efeito que peça resistência.", "expression": null, "danos": null, "mp_cost": 3, "color": "#c9d6e8", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fumaca.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": {"nome": "Servo Invisível", "quantidade": 3, "tamanho": 0.5, "imagem": null, "cor": null}, "circulo": 2, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "longo", "alvo": "criaturas conjuradas", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 servo", "custo": 2, "dados": "", "repetivel": true, "descricao": "Invoca mais um.", "ajudante": {"nome": "Servo Invisível", "quantidade": 1, "tamanho": 0.5}},
    {"nome": "Fazer uma perícia", "custo": 3, "dados": "", "repetivel": false, "descricao": "Eles realizam uma tarefa por você: passam num teste de CD até o seu nível +2 por servo, no tempo normal da perícia. Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Silêncio", "resumo": "Nenhum som na área: todos surdos e sem lançar magias.", "description": "2º círculo. Padrão, alcance médio, esfera com 6 m de raio, sustentada.\nComo magias exigem palavras, normalmente nenhuma pode ser lançada lá dentro.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8a93a6", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/aura-roxa.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "ilusão", "execucao": "padrão", "alcance": "médio", "alvo": "esfera com 6 m de raio", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Num objeto", "custo": 1, "dados": "", "repetivel": false, "descricao": "O silêncio sai de 1 objeto, com 3 m de raio. Se for de alguém contra a vontade, Vontade anula.", "area": {"kind": "esfera", "size": 2}},
    {"nome": "Som preso", "custo": 2, "dados": "", "repetivel": false, "descricao": "Dura a cena: nenhum som sai da área, mas dentro dela se fala, ouve e conjura normalmente."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Soco de Arsenal", "resumo": "Soco à distância: 4d6 + sua Força e empurra 3 m.", "description": "2º círculo. Padrão, alcance médio, 1 criatura. Fortitude parcial.\nSome sua Força ao resultado. Quem passa sofre metade e não é empurrado.", "expression": "4d6", "danos": [{"dados": "4d6", "tipo": "impacto"}], "mp_cost": 3, "color": "#c9a27a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-punho-de-pedra.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Braço longo", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, em você, pela cena: seus ataques corpo a corpo têm 3 m a mais de alcance.", "alvo": "voce", "dados_base": ""},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true},
    {"nome": "Empurrão +3 m", "custo": 4, "dados": "", "repetivel": true},
    {"nome": "Dano de essência", "custo": 5, "dados": "", "repetivel": false, "descricao": "O dano passa a ser de essência."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sopro das Uivantes", "resumo": "Cone gelado: 4d6, derruba e empurra 6 m.", "description": "2º círculo. Padrão, pessoal, cone de 9 m. Fortitude parcial.\nQuem passa sofre metade. Criaturas até Médias que falhem caem e são empurradas; se baterem em algo sólido, param e sofrem mais 2d6 de impacto.", "expression": "4d6", "danos": [{"dados": "4d6", "tipo": "frio"}], "mp_cost": 3, "color": "#8fd3ff", "area_kind": "cone", "area_size": 6, "sprite_url": "/sprites/magias/cone-gelo.webp", "sprite_mode": "geral", "sprite_frames": 11, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 9 m", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true, "danos": [{"dados": "2d6", "tipo": "frio"}]},
    {"nome": "Criaturas maiores", "custo": 3, "dados": "", "repetivel": true, "descricao": "+1 categoria no tamanho máximo que pode ser derrubado. Requer 3º círculo."},
    {"nome": "Bateu na parede", "custo": 0, "dados": "2d6", "repetivel": false, "descricao": "Soma o dano da colisão.", "danos": [{"dados": "2d6", "tipo": "impacto"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sussurros Insanos", "resumo": "Palavras sem nexo deixam o alvo confuso.", "description": "2º círculo. Padrão, alcance curto, 1 humanoide, cena. Vontade anula.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 3, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/tontura.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide", "duracao": "cena", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Qualquer criatura", "custo": 3, "dados": "", "repetivel": false},
    {"nome": "Criaturas escolhidas", "custo": 12, "dados": "", "repetivel": false, "descricao": "Requer 5º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Tempestade Divina", "resumo": "Vendaval com chuva, neve ou granizo a céu aberto.", "description": "2º círculo. Ação completa, alcance longo, cilindro com 15 m de raio e 15 m de altura, sustentada.\nAtaques à distância sofrem –5, chamas se apagam e névoas somem. Se quiser, some chuva (–5 em Percepção), neve (igual e terreno difícil) ou granizo (igual e 1 de impacto por rodada). 15 m de altura.", "expression": null, "danos": null, "mp_cost": 3, "color": "#5a7bd8", "area_kind": "esfera", "area_size": 10, "sprite_url": "/sprites/magias/redemoinho.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "evocação", "execucao": "completa", "alcance": "longo", "alvo": "cilindro com 15 m de raio e 15 m de altura", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Raios", "custo": 1, "dados": "3d8", "repetivel": false, "descricao": "Uma vez por rodada, com uma ação padrão, um raio cai num alvo na área (Reflexos, metade).", "danos": [{"dados": "3d8", "tipo": "eletricidade"}]},
    {"nome": "+1d8 nos raios", "custo": 2, "dados": "1d8", "repetivel": true, "descricao": "Exige a melhoria Raios.", "danos": [{"dados": "1d8", "tipo": "eletricidade"}]},
    {"nome": "Chuva grossa", "custo": 3, "dados": "", "repetivel": false, "descricao": "Revela silhuetas invisíveis, deixa lentas criaturas até Médias, e voadores testam Atletismo a cada rodada ou caem."},
    {"nome": "Granizo forte", "custo": 3, "dados": "2d6", "repetivel": false, "descricao": "No lugar de 1 de dano por rodada.", "danos": [{"dados": "2d6", "tipo": "impacto"}]},
    {"nome": "Nevasca", "custo": 3, "dados": "2d6", "repetivel": false, "descricao": "Quem está na neve sofre o dano no início dos próprios turnos.", "danos": [{"dados": "2d6", "tipo": "frio"}]},
    {"nome": "90 m de raio", "custo": 3, "dados": "", "repetivel": false, "area": {"kind": "esfera", "size": 60}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Toque Vampírico", "resumo": "Toque sombrio: 6d6, e você cura metade do dano.", "description": "2º círculo. Padrão, toque, 1 criatura. Fortitude reduz à metade.\nSó cura se causar dano.", "expression": "6d6", "danos": [{"dados": "6d6", "tipo": "trevas"}], "mp_cost": 3, "color": "#b3202e", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sangue.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true},
    {"nome": "Golpe junto", "custo": 2, "dados": "", "repetivel": false, "descricao": "Sem teste de resistência: você faz um ataque corpo a corpo e, se acertar, soma o dano da magia e cura metade dela."},
    {"nome": "Toque sustentado", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, pela cena: a cada rodada, com uma ação padrão, toca 1 criatura, causa 3d6 e cura metade. Requer 3º círculo.", "dados_base": "3d6"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Traição Mágica", "resumo": "Magias ativas no alvo explodem: 1d8 por círculo.", "description": "2º círculo. Padrão, alcance curto, 1 criatura. Vontade reduz à metade.\nSome os círculos de todas as magias que o afetam: Velocidade e Voo (2º e 3º) dão 5d8. A rolagem começa em 1d8.", "expression": "1d8", "danos": [{"dados": "1d8", "tipo": "essência"}], "mp_cost": 3, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/explosao-azul.webp", "sprite_mode": "quadrado", "sprite_frames": 14, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade reduz à metade", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "+1 círculo", "custo": 0, "dados": "1d8", "repetivel": true, "descricao": "Use uma vez por círculo além do primeiro.", "danos": [{"dados": "1d8", "tipo": "essência"}]},
    {"nome": "Criaturas escolhidas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo.", "alvo": "varios"},
    {"nome": "Sem resistência", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Traição da Lâmina", "resumo": "A arma do inimigo se volta contra ele.", "description": "2º círculo. Padrão, alcance curto, 1 arma em posse de uma criatura, cena, até ser descarregada. Vontade (veja texto).\nAo atacar com ela, o usuário testa Vontade; se falhar, vira o alvo do próprio ataque. Depois desse ataque, a magia acaba.", "expression": null, "danos": null, "mp_cost": 3, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas-cruzadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "1 arma em posse de uma criatura", "duracao": "cena, até ser descarregada", "resistencia": "Vontade (veja texto)", "fonte": "Deuses de Arton",
   "melhorias": [
    {"nome": "Atingir outro", "custo": 1, "dados": "", "repetivel": false, "descricao": "A arma se volta contra outra criatura em alcance curto, à sua escolha."},
    {"nome": "Armadilha de 1 dia", "custo": 1, "dados": "", "repetivel": false, "descricao": "Lançada em 1 arma, dura 1 dia ou até agir. Requer 3º círculo."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Lâmina envenenada", "custo": 2, "dados": "", "repetivel": false, "descricao": "O ataque aplica no usuário uma dose de veneno sua, com a CD da magia."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Transposição", "resumo": "Duas criaturas voluntárias trocam de lugar na hora.", "description": "2º círculo. Padrão, alcance curto, 2 criaturas voluntárias.\nLevam o equipamento junto.", "expression": null, "danos": null, "mp_cost": 3, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/salto.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "2 criaturas voluntárias", "duracao": "instantânea", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "+2 alvos", "custo": 2, "dados": "", "repetivel": true, "descricao": "Você decide quem troca com quem."},
    {"nome": "Sem ver o alvo", "custo": 5, "dados": "", "repetivel": false, "descricao": "Dispensa linha de efeito, mas não o alcance. Requer 3º círculo."},
    {"nome": "Trocar lacaios", "custo": 5, "dados": "", "repetivel": false, "descricao": "2 criaturas do tipo lacaio; Vontade anula. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Vestimenta da Fé", "resumo": "Armadura, escudo ou roupa dá +2 na Defesa por 1 dia.", "description": "2º círculo. Padrão, toque, 1 armadura, escudo ou vestuário, 1 dia.\nNa roupa, não acumula com armadura. Conta como bônus de encanto.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/escudos-dourados.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 armadura, escudo ou vestuário", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Resistências também", "custo": 3, "dados": "", "repetivel": false, "descricao": "O mesmo bônus em testes de resistência. Requer 3º círculo."},
    {"nome": "+1 no bônus", "custo": 4, "dados": "", "repetivel": true},
    {"nome": "Redução de dano 5", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Viagem Onírica", "resumo": "Seu espírito deixa o corpo e voa 18 m, sem poder agir.", "description": "2º círculo. Padrão, pessoal, cena.\nSeu corpo dorme. O espírito é incorpóreo e translúcido, vê e ouve, mas não fala, ataca nem lança magias, e sofre o que afeta incorpóreos. No fim, ou se mexerem no corpo, você volta e acorda. –10 em Percepção para ruídos perto do corpo.", "expression": null, "danos": null, "mp_cost": 3, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sono.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 2, "tipo": "arcana", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Falar", "custo": 2, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Lançar magias", "custo": 5, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Voz Divina", "resumo": "Converse com criaturas de qualquer tipo.", "description": "2º círculo. Padrão, pessoal, cena.\nVale para animal, construto, espírito, humanoide, monstro e morto-vivo, mesmo sem idioma em comum, no limite da Inteligência deles. A atitude não muda, mas Diplomacia pode ajudar.", "expression": null, "danos": null, "mp_cost": 3, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/palavra.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 2, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Falar com os mortos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Um cadáver com cabeça responde, de forma curta e enigmática, ao que sabia em vida. Uma vez por corpo."},
    {"nome": "Plantas e rochas", "custo": 1, "dados": "", "repetivel": false, "descricao": "Elas percebem pouco e respondem de forma simples."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Anular a Luz", "resumo": "Onda de trevas: dissipa magias, protege aliados e enjoa inimigos.", "description": "3º círculo. Padrão, pessoal, esfera com 6 m de raio.\nDissipa magias de até 3º círculo na área (Religião contra a CD de cada uma). Aliados na área recebem +4 na Defesa até o fim da cena. Inimigos ficam enjoados por 1d4 rodadas, uma vez por cena. Anula Dispersar as Trevas.", "expression": null, "danos": null, "mp_cost": 6, "color": "#6b4fa0", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/escuridao.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 6 m de raio", "duracao": "veja texto", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 na Defesa", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magias de 4º círculo", "custo": 4, "dados": "", "repetivel": false, "descricao": "Dissipa até 4º círculo. Requer 4º círculo."},
    {"nome": "Magias de 5º círculo", "custo": 9, "dados": "", "repetivel": false, "descricao": "Dissipa até 5º círculo. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Banimento", "resumo": "Expulsa um ser de outro mundo ou derruba um morto-vivo.", "description": "3º círculo. 1d3+1 rodadas, alcance curto, 1 criatura. Vontade parcial.\nUma criatura de outro mundo volta para um lugar aleatório de lá. Um morto-vivo cai a 0 PV. Quem passa fica enjoado por 1d4 rodadas. Cada item que se oponha ao alvo aumenta a CD em 2.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/portal.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "abjuração", "execucao": "1d3+1 rodadas", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Devolver conjurada", "custo": 0, "dados": "", "repetivel": false, "descricao": "Em vez disso, manda de volta uma criatura conjurada, sem teste."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Coluna de Chamas", "resumo": "Pilar de fogo sagrado: 6d6 de fogo e 6d6 de luz.", "description": "3º círculo. Padrão, alcance longo, cilindro com 3 m de raio e 30 m de altura. Reflexos reduz à metade.\nAtinge criaturas e objetos soltos num cilindro de 3 m de raio e 30 m de altura.", "expression": "6d6+6d6", "danos": [{"dados": "6d6", "tipo": "fogo"}, {"dados": "6d6", "tipo": "luz"}], "mp_cost": 6, "color": "#f2a030", "area_kind": "esfera", "area_size": 2, "sprite_url": "/sprites/magias/sol.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "longo", "alvo": "cilindro com 3 m de raio e 30 m de altura", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d6 de fogo", "custo": 1, "dados": "1d6", "repetivel": true, "danos": [{"dados": "1d6", "tipo": "fogo"}]},
    {"nome": "+1d6 de luz", "custo": 1, "dados": "1d6", "repetivel": true, "danos": [{"dados": "1d6", "tipo": "luz"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Comunhão com a Natureza", "resumo": "Ganhe 6d4 em dados para gastar em perícias na natureza.", "description": "3º círculo. Ação completa, pessoal, 1 dia.\nVocê sente a região num raio de um dia de viagem e guarda 6d4 de auxílio. Num teste de perícia em área natural, gaste 2d4 (mais 2d4 por círculo acima do 3º que você lança) e some ao teste. Acaba quando os dados acabam.", "expression": null, "danos": null, "mp_cost": 6, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-arvore.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "adivinhação", "execucao": "completa", "alcance": "pessoal", "alvo": "você", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Descobrir informações", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, 1 minuto, instantânea: 1d4+1 informações sobre terreno, animais, plantas, minerais, água ou criaturas antinaturais da região.", "aura": false},
    {"nome": "+2 dados de auxílio", "custo": 3, "dados": "", "repetivel": true},
    {"nome": "Dados viram d6", "custo": 4, "dados": "", "repetivel": false},
    {"nome": "Dados viram d8", "custo": 8, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Contato Extraplanar", "resumo": "Pacto com outro plano: 6d6 de auxílio, mas cada 6 custa 1 PM.", "description": "3º círculo. Ação completa, pessoal, 1 dia.\nNum teste de perícia, gaste 1d6 (mais 1d6 por círculo acima do 3º que você lança) e some ao teste. A cada 6 rolado, a entidade suga 1 PM seu. Acaba sem dados, sem PM ou no fim do dia.", "expression": null, "danos": null, "mp_cost": 6, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/portal.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "adivinhação", "execucao": "completa", "alcance": "pessoal", "alvo": "você", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 dado de auxílio", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Dados viram d12", "custo": 8, "dados": "", "repetivel": false, "descricao": "A cada 12 rolado, a entidade suga 2 PM. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar Terra", "resumo": "Amoleça, molde ou endureça terra e pedra.", "description": "3º círculo. Padrão, alcance longo, 9 cubos com 1,5 m de lado.\nAfeta 9 cubos de 1,5 m. Escolha:\nAmolecer: teto ou coluna desaba, 10d6 de impacto (Reflexos reduz à metade); no piso, cria terreno difícil.\nModelar: faz objetos simples até Enormes, uma passagem ou paredes (RD 8 e 50 PV a cada 3 m).\nSolidificar: lama ou areia vira terra ou pedra e agarra quem pisa nela (ação padrão e Acrobacia ou Atletismo para sair).", "expression": null, "danos": null, "mp_cost": 6, "color": "#a07a3c", "area_kind": "quadrado", "area_size": 3, "sprite_url": "/sprites/magias/rachadura.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "longo", "alvo": "9 cubos com 1,5 m de lado", "duracao": "instantânea", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Desabamento", "custo": 0, "dados": "10d6", "repetivel": false, "descricao": "Rola o dano de Amolecer.", "danos": [{"dados": "10d6", "tipo": "impacto"}]},
    {"nome": "+2 cubos de 1,5 m", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Fundir-se à pedra", "custo": 1, "dados": "", "repetivel": false, "descricao": "Pessoal, 1 dia: você entra numa superfície de pedra ou terra e percebe tudo ao redor. Se ela for destruída, você sai e sofre 10d6 de impacto.", "area": null},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar Água", "resumo": "Congele, derreta, evapore, eleve ou parta a água da área.", "description": "3º círculo. Padrão, alcance longo, esfera com 30 m de raio, cena.\nEscolha:\nCongelar: a água vira gelo; quem nada fica imóvel (padrão e Atletismo ou Acrobacia para sair).\nDerreter: gelo vira água e a magia acaba.\nEnchente: sobe até 4,5 m, ou uma embarcação ganha +3 m de deslocamento.\nEvaporar: água e gelo somem e a magia acaba; 10d8 de fogo em elementais da água, plantas monstruosas e imunes a frio, metade nos outros seres vivos (Fortitude reduz à metade).\nPartir: baixa até 4,5 m; abre caminho no raso ou redemoinho no fundo (Pilotagem escapa). Elementais da água ficam lentos.", "expression": null, "danos": null, "mp_cost": 6, "color": "#4aa8ff", "area_kind": "esfera", "area_size": 20, "sprite_url": "/sprites/magias/agua.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "longo", "alvo": "esfera com 30 m de raio", "duracao": "cena", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Evaporar", "custo": 0, "dados": "10d8", "repetivel": false, "descricao": "Rola o dano.", "danos": [{"dados": "10d8", "tipo": "fogo"}]},
    {"nome": "+2d8 em Evaporar", "custo": 2, "dados": "2d8", "repetivel": true, "danos": [{"dados": "2d8", "tipo": "fogo"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Convocação Instantânea", "resumo": "Traz para sua mão um objeto marcado, de qualquer lugar.", "description": "3º círculo. Padrão, alcance ilimitado, 1 objeto de até 2 espaços.\nO objeto (até 2 espaços) precisa ter sua runa, que custa T$ 5. Se estiver com outra criatura, ele não vem, mas você descobre onde e com quem está.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/estrela.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "ilimitado", "alvo": "1 objeto de até 2 espaços", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mandar de volta", "custo": 1, "dados": "", "repetivel": false, "descricao": "Por até 1 hora, uma ação de movimento devolve o objeto ao lugar."},
    {"nome": "Baú no Éter", "custo": 1, "dados": "", "repetivel": false, "descricao": "Permanente, sacrifício de 1 PM: esconde um baú de 20 espaços no Éter e o chama com uma ação padrão. Componentes: baú (T$ 1.000) e miniatura dele (T$ 100)."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Objeto de até 10 espaços", "custo": 2, "dados": "", "repetivel": false, "descricao": "Se for grande demais, surge ao seu lado."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Coração Imortal", "resumo": "Fortificação 100% e imunidade a sangramento.", "description": "3º círculo. Padrão, pessoal, cena.\nVocê concentra sua força vital numa parte do corpo até o fim da cena.", "expression": null, "danos": null, "mp_cost": 6, "color": "#b3202e", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-coracao-alado.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "necromancia", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton",
   "melhorias": [
    {"nome": "Um dia", "custo": 2, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Salvo da morte", "custo": 4, "dados": "", "repetivel": false, "descricao": "Ao chegar a 0 PV ou menos, você cura 30 PV e a magia acaba. Uma vez por dia. Componente: coração de pedra (T$ 100)."},
    {"nome": "+10 PV na cura", "custo": 2, "dados": "", "repetivel": true, "descricao": "Exige a melhoria Salvo da morte."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Despertar Consciência", "resumo": "Um animal ou planta ganha razão e vira seu parceiro.", "description": "3º círculo. Ação completa, toque, 1 animal ou planta, 1 dia.\nO alvo passa a ter Inteligência –1, fala e vira parceiro veterano: ajudante, combatente, fortão, guardião, médico, perseguidor ou vigilante. Num parceiro que você já tem, sobe um passo (uma vez); se já for mestre, ganha outro tipo iniciante.", "expression": null, "danos": null, "mp_cost": 6, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mente-divina.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "encantamento", "execucao": "completa", "alcance": "toque", "alvo": "1 animal ou planta", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Escultura", "custo": 4, "dados": "", "repetivel": false, "descricao": "Anima 1 escultura mundana, que conta como construto."},
    {"nome": "Permanente", "custo": 4, "dados": "", "repetivel": false, "descricao": "Você fica com –3 PM."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Dificultar Detecção", "resumo": "Esconde o alvo de magias de adivinhação.", "description": "3º círculo. Padrão, toque, 1 criatura ou objeto, 1 dia.\nQuem usar adivinhação para achar o alvo ou seu equipamento testa Vontade; se falhar, a magia não funciona e os PM são gastos.", "expression": null, "danos": null, "mp_cost": 6, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-cego.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura ou objeto", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Cubo de 9 m", "custo": 4, "dados": "", "repetivel": false, "descricao": "Protege tudo o que estiver na área.", "area": {"kind": "quadrado", "size": 6, "sprite_mode": "geral"}},
    {"nome": "Uma semana", "custo": 4, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 semana."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Dispersar as Trevas", "resumo": "Clarão que dissipa magias, protege aliados e cega inimigos.", "description": "3º círculo. Padrão, pessoal, esfera com 6 m de raio.\nDissipa magias de até 3º círculo na área (Religião contra a CD de cada uma). Aliados na área recebem +4 em resistências e redução de trevas 10 até o fim da cena. Inimigos ficam cegos por 1d4 rodadas, uma vez por cena. Anula Anular a Luz.", "expression": null, "danos": null, "mp_cost": 6, "color": "#ffe27a", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/luar.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 6 m de raio", "duracao": "veja texto", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 nas resistências", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Imune a trevas", "custo": 4, "dados": "", "repetivel": false, "descricao": "Em vez disso, alcance curto, 1 criatura, cena: imune a efeitos de trevas.", "area": null},
    {"nome": "Magias de 4º círculo", "custo": 4, "dados": "", "repetivel": false, "descricao": "Dissipa até 4º círculo. Requer 4º círculo."},
    {"nome": "Magias de 5º círculo", "custo": 9, "dados": "", "repetivel": false, "descricao": "Dissipa até 5º círculo. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Enxame Rubro de Ichabod", "resumo": "Enxame da Tormenta: 4d12 de ácido por rodada.", "description": "3º círculo. Padrão, alcance médio, 1 enxame Grande (quadrado de 3 m), sustentada. Reflexos reduz à metade.\nO enxame divide espaço com criaturas e fere no fim dos seus turnos. Uma ação de movimento o leva até 12 m.", "expression": "4d12", "danos": [{"dados": "4d12", "tipo": "ácido"}], "mp_cost": 6, "color": "#d1333f", "area_kind": "quadrado", "area_size": 2, "sprite_url": "/sprites/magias/morcegos.webp", "sprite_mode": "geral", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 enxame Grande (quadrado de 3 m)", "duracao": "sustentada", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Agarrar", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem falha fica agarrado (ação padrão e Acrobacia ou Atletismo para sair). Mover o enxame solta a vítima."},
    {"nome": "+1d12 de dano", "custo": 2, "dados": "1d12", "repetivel": true},
    {"nome": "Dano de trevas", "custo": 2, "dados": "", "repetivel": false, "descricao": "O dano passa a ser de trevas."},
    {"nome": "Enxame Enorme", "custo": 3, "dados": "", "repetivel": false, "descricao": "Quadrado de 6 m.", "area": {"kind": "quadrado", "size": 4}},
    {"nome": "Voo 18 m", "custo": 3, "dados": "", "repetivel": false, "descricao": "Passa a ocupar um cubo."},
    {"nome": "Multiplicar", "custo": 4, "dados": "", "repetivel": false, "descricao": "No início dos seus turnos, role 1d6: com 5 ou 6, surge outro enxame ao lado. Uma ação de movimento move todos. Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Erupção Glacial", "resumo": "Estacas de gelo: 4d6 de corte, 4d6 de frio e derruba.", "description": "3º círculo. Padrão, alcance médio, quadrado de 6 m de lado. Reflexos parcial.\nQuem passa evita o corte e a queda. As estacas ficam pela cena: terreno difícil e cobertura leve. Fogo mágico as destrói.", "expression": "4d6+4d6", "danos": [{"dados": "4d6", "tipo": "corte"}, {"dados": "4d6", "tipo": "frio"}], "mp_cost": 6, "color": "#8fd3ff", "area_kind": "quadrado", "area_size": 4, "sprite_url": "/sprites/magias/gelo-explosao.webp", "sprite_mode": "geral", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "quadrado de 6 m de lado", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de cada", "custo": 3, "dados": "2d6+2d6", "repetivel": true, "danos": [{"dados": "2d6", "tipo": "corte"}, {"dados": "2d6", "tipo": "frio"}]},
    {"nome": "Granizo", "custo": 4, "dados": "3d6+3d6", "repetivel": false, "descricao": "Em vez disso, sustentada, 6 m de raio: 3d6 de impacto e 3d6 de frio, sem teste, com camuflagem leve e piso escorregadio. Requer 4º círculo.", "area": {"kind": "esfera", "size": 4}, "dados_base": "", "danos": [{"dados": "3d6", "tipo": "impacto"}, {"dados": "3d6", "tipo": "frio"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Ferver Sangue", "resumo": "O sangue ferve: 4d8 de fogo por rodada e enjoo.", "description": "3º círculo. Padrão, alcance curto, 1 criatura, sustentada. Fortitude parcial.\nO dano ocorre ao lançar e no início de cada turno seu. Fortitude reduz à metade e evita o enjoo; dois sucessos seguidos encerram a magia. Se a magia levar o alvo a 0 PV, ele explode e morre: 6d6 de fogo a até 3 m (Reflexos reduz à metade). Não afeta quem não tem sangue.", "expression": "4d8", "danos": [{"dados": "4d8", "tipo": "fogo"}], "mp_cost": 6, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sangue.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "sustentada", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8 de dano", "custo": 2, "dados": "1d8", "repetivel": true},
    {"nome": "Criaturas escolhidas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Requer 5º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Globo de Invulnerabilidade", "resumo": "Esfera de 3 m de raio que barra magias de até 2º círculo.", "description": "3º círculo. Padrão, pessoal, sustentada.\nNenhuma magia desses círculos atinge quem está dentro, nem em área; de dentro para fora, elas funcionam. Efeitos que entram ficam suprimidos. A esfera não se move, e qualquer um pode entrar e sair. Só é dissipada por magia lançada direto em você.", "expression": null, "danos": null, "mp_cost": 6, "color": "#4aa8ff", "area_kind": "esfera", "area_size": 2, "sprite_url": "/sprites/magias/antimagia.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Até 3º círculo", "custo": 4, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Até 4º círculo", "custo": 9, "dados": "", "repetivel": false, "descricao": "Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Heroísmo", "resumo": "Imune a medo, 40 PV temporários e +4 contra o inimigo mais forte.", "description": "3º círculo. Padrão, toque, 1 criatura, cena.\nO alvo recebe +4 em ataque e dano contra o inimigo de maior ND na cena.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-escudo-alado.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Bônus de +6", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Ilusão Lacerante", "resumo": "Perigo falso que fere de verdade: 3d6 psíquico por rodada.", "description": "3º círculo. Padrão, alcance médio, cubo de 9 m, sustentada. Vontade anula.\nAo lançar, e sempre que alguém começar o turno na área, Vontade ou acredita na ilusão e sofre 3d6 psíquico não letal. Só quem falha a vê.", "expression": "3d6", "danos": [{"dados": "3d6", "tipo": "psíquico"}], "mp_cost": 6, "color": "#b07cff", "area_kind": "quadrado", "area_size": 6, "sprite_url": "/sprites/magias/tentaculos.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "médio", "alvo": "cubo de 9 m", "duracao": "sustentada", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 3, "dados": "2d6", "repetivel": true},
    {"nome": "Cubo de 90 m", "custo": 4, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo.", "area": {"kind": "quadrado", "size": 60}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Imobilizar", "resumo": "Paralisa um humanoide ou animal.", "description": "3º círculo. Padrão, alcance curto, 1 humanoide ou animal, cena. Vontade parcial.\nQuem passa fica só lento. A cada rodada, o alvo pode gastar uma ação completa para refazer o teste e se livrar.", "expression": null, "danos": null, "mp_cost": 6, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 humanoide ou animal", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Espírito", "custo": 1, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 espírito."},
    {"nome": "+1 alvo", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Qualquer criatura", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Lendas e Histórias", "resumo": "Descubra tudo sobre a criatura, o objeto ou o local tocado.", "description": "3º círculo. Padrão, toque, 1 criatura, objeto ou local, sustentada.\nA cada rodada que mantiver a magia, você descobre, a critério do mestre: o que testes de Conhecimento revelariam; as habilidades do alvo (estatísticas e fraquezas de uma criatura ou o efeito de um item); ou as magias ativas nele.", "expression": null, "danos": null, "mp_cost": 6, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/compreensao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "adivinhação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura, objeto ou local", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "À distância", "custo": 4, "dados": "", "repetivel": false, "descricao": "Um dia de execução, alcance ilimitado: basta um nome, descrição ou localização. Componente: cuba de ouro e ingredientes (T$ 1.000)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Manto de Sombras", "resumo": "Você fica incorpóreo e salta entre sombras.", "description": "3º círculo. Padrão, pessoal, sustentada.\nSó magia e seres incorpóreos afetam você. Atravessa objetos, mas não os segura nem ataca criaturas normais; magias ainda as atingem. Na luz direta, sofre 1 de dano por rodada. Com uma ação de movimento e 1 PM, vai de uma sombra do seu tamanho a outra em alcance médio.", "expression": null, "danos": null, "mp_cost": 6, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/morte.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 4, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura voluntária. Requer 4º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Miragem", "resumo": "Faz um terreno parecer outro por 1 dia.", "description": "3º círculo. Padrão, alcance longo, cubo de até 90 m de lado, 1 dia. Vontade desacredita.\nMuda a aparência, os sons e os cheiros. Pode criar, alterar ou esconder estruturas, mas não criaturas. Serve para armadilhas: um precipício pode parecer um lago.", "expression": null, "danos": null, "mp_cost": 6, "color": "#b07cff", "area_kind": "quadrado", "area_size": 60, "sprite_url": "/sprites/magias/nevoa.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "longo", "alvo": "cubo de até 90 m de lado", "duracao": "1 dia", "resistencia": "Vontade desacredita", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criaturas também", "custo": 4, "dados": "", "repetivel": false, "descricao": "Altera a aparência das escolhidas, como Disfarce Ilusório."},
    {"nome": "Permanente", "custo": 9, "dados": "", "repetivel": false, "descricao": "Componente: pó de diamante (T$ 1.000). Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Missão Divina", "resumo": "Obriga o alvo a cumprir uma tarefa em até 1 semana.", "description": "3º círculo. Padrão, alcance curto, 1 criatura, 1 semana ou até ser descarregada. Vontade anula (veja texto).\nEle pode recusar, mas a cada dia sem se esforçar testa Vontade; se falhar, sofre –2 em todos os testes e rolagens, que se acumula. Não vale para suicídio nem para o impossível. Acaba quando a tarefa é cumprida.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/runas.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "1 semana ou até ser descarregada", "resistencia": "Vontade anula (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Marca de criminoso", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, permanente, você fica com –1 PM: cada vez que o alvo faz a ação proibida, sofre –2 acumulativo em testes. Só você ou Purificação a removem."},
    {"nome": "Um ano", "custo": 4, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 ano ou até cumprir."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Muralha Elemental", "resumo": "Muro ou cúpula de fogo ou de gelo.", "description": "3º círculo. Padrão, alcance médio, muralha de energia, cena.\nMuro de até 30 m por 3 m, ou cúpula de 3 m de raio.\nFogo: um lado irradia 2d6 de fogo a até 6 m, ao lançar e no início dos seus turnos. Atravessar causa 8d6 de fogo; quem está no lugar ao surgir testa Reflexos para metade e para sair.\nGelo: cada 3 m tem Defesa 8, 40 PV e RD 5, e fogo causa o dobro. A cúpula prende (Reflexos escapa). Passar por um trecho rompido causa 4d6 de frio.\nA magia rola a travessia do fogo.", "expression": "8d6", "danos": [{"dados": "8d6", "tipo": "fogo"}], "mp_cost": 6, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/anel-de-fogo.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "muralha de energia", "duracao": "cena", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Gelo", "custo": 0, "dados": "4d6", "repetivel": false, "descricao": "Rola 4d6 de frio, de quem passa por um trecho rompido.", "dados_base": "", "danos": [{"dados": "4d6", "tipo": "frio"}]},
    {"nome": "+2d6 por atravessar", "custo": 2, "dados": "2d6", "repetivel": true},
    {"nome": "Maior", "custo": 2, "dados": "", "repetivel": true, "descricao": "+15 m de comprimento e +3 m de altura, até 60 m por 9 m."},
    {"nome": "Essência", "custo": 4, "dados": "", "repetivel": false, "descricao": "Sustentada: muro invisível e indestrutível, que barra até incorpóreos. Só teletransporte e magias diretas passam. Requer 4º círculo.", "dados_base": ""},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Pele de Pedra", "resumo": "Sua pele endurece: redução de dano 5.", "description": "3º círculo. Padrão, pessoal, cena.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 6, "color": "#a07a3c", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-punho-de-pedra.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura.", "alvo": "alvo"},
    {"nome": "Um dia", "custo": 4, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Pele de aço", "custo": 4, "dados": "", "repetivel": false, "descricao": "A redução passa a 10. Requer 4º círculo."},
    {"nome": "Petrificar", "custo": 4, "dados": "", "repetivel": false, "descricao": "Em vez disso, toque, Fortitude anula: 1 criatura vira estátua por 1d4 rodadas, com os PV dela e RD 8. Se quebrar, ela morre. Requer 4º círculo.", "alvo": "alvo"},
    {"nome": "Petrificar de vez", "custo": 9, "dados": "", "repetivel": false, "descricao": "Como a anterior, permanente. Requer 5º círculo.", "alvo": "alvo"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Poeira da Podridão", "resumo": "Nuvem que apodrece: 2d8+8 de trevas por rodada e impede cura.", "description": "3º círculo. Padrão, alcance médio, nuvem com 6 m de raio, cena. Fortitude (veja texto).\nO dano ocorre ao lançar e no início dos seus turnos (Fortitude reduz à metade). Quem falha não recupera PV por 1 rodada.", "expression": "2d8+8", "danos": [{"dados": "2d8+8", "tipo": "trevas"}], "mp_cost": 6, "color": "#8a9a3c", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/nevoa-verde.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "médio", "alvo": "nuvem com 6 m de raio", "duracao": "cena", "resistencia": "Fortitude (veja texto)", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+4 de dano", "custo": 2, "dados": "1d8+4", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Potência Divina", "resumo": "Você cresce e recebe Força +4 e RD 10, mas não lança magias.", "description": "3º círculo. Padrão, pessoal, sustentada.\nAumenta uma categoria de tamanho, com o equipamento.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-punho.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Força +1", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Outra criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 devoto do mesmo deus que você.", "alvo": "alvo"},
    {"nome": "RD +5", "custo": 5, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Proteção contra Magia", "resumo": "O alvo recebe +5 em resistências contra magias.", "description": "3º círculo. Padrão, toque, 1 criatura, cena.\nDura até o fim da cena.", "expression": null, "danos": null, "mp_cost": 6, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dissipar.webp", "sprite_mode": "quadrado", "sprite_frames": 16, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Bônus de +10", "custo": 4, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "Imune a uma escola", "custo": 4, "dados": "", "repetivel": false, "descricao": "Em vez do bônus, você escolhe a escola de magia. Requer 4º círculo."},
    {"nome": "Imune a duas escolas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Em vez do bônus. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Selo de Mana", "resumo": "Toda ação do alvo que gaste PM pode falhar.", "description": "3º círculo. Padrão, toque, 1 criatura, cena. Vontade parcial.\nA cada ação com gasto de PM, ele testa Vontade; se falhar, a ação não tem efeito e os PM são gastos mesmo assim.", "expression": null, "danos": null, "mp_cost": 6, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-mao-vermelha.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "encantamento", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criaturas escolhidas", "custo": 4, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 4º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Servo Divino", "resumo": "Um espírito enviado por seu deus cumpre uma tarefa de até 1 hora.", "description": "3º círculo. Padrão, alcance curto, criatura conjurada, cena ou até ser descarregada.\nPode ser simples (\"leve-nos ao topo da montanha\") ou complexa (\"escolte essas pessoas até o castelo\"). O mestre escolhe o tipo de espírito, que parte ao terminar. Componente: pagamento de T$ 100 ao espírito, na forma que o mestre definir.", "expression": null, "danos": null, "mp_cost": 6, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-aguia.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": {"nome": "Servo Divino", "quantidade": 1, "tamanho": 1, "imagem": null, "cor": null}, "circulo": 3, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "criatura conjurada", "duracao": "cena ou até ser descarregada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Tarefa de um dia", "custo": 4, "dados": "", "repetivel": false, "descricao": "Pagamento de T$ 500."},
    {"nome": "Tarefa de uma semana", "custo": 9, "dados": "", "repetivel": false, "descricao": "Pagamento de T$ 1.000."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Servo Morto-Vivo", "resumo": "Transforma um cadáver em esqueleto ou zumbi obediente.", "description": "3º círculo. Ação completa, toque, 1 cadáver.\nVale para cadáver de humanoide, animal ou monstro. O servo cumpre qualquer ordem e pode ser um parceiro iniciante: ajudante, atirador, combatente, fortão, guardião ou montaria. Uma vez por rodada, ao sofrer dano, você pode sacrificar um servo para evitá-lo. Componente: ônix negro (T$ 100).", "expression": null, "danos": null, "mp_cost": 6, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/necromancia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": {"nome": "Esqueleto", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/esqueleto.webp", "cor": null}, "circulo": 3, "tipo": "universal", "escola": "necromancia", "execucao": "completa", "alcance": "toque", "alvo": "1 cadáver", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Carniçal", "custo": 3, "dados": "", "repetivel": false, "descricao": "Parceiro veterano: ajudante, atirador, combatente, fortão ou guardião. Componente: pó de ônix (T$ 500).", "ajudante": {"nome": "Carniçal", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/carnical.webp"}},
    {"nome": "Sombra", "custo": 3, "dados": "", "repetivel": false, "descricao": "Parceiro veterano: assassino, combatente ou perseguidor. Componente: pó de ônix (T$ 500).", "ajudante": {"nome": "Sombra", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/sombra.webp"}},
    {"nome": "Múmia", "custo": 7, "dados": "", "repetivel": false, "descricao": "Parceiro mestre: ajudante, destruidor, guardião ou médico. Componente: ferramentas de embalsamar (T$ 1.000). Requer 4º círculo.", "ajudante": {"nome": "Múmia", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/carnical.webp"}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sopro da Salvação", "resumo": "Cone de luz: cura 2d8+4 e remove uma condição de aliados.", "description": "3º círculo. Padrão, pessoal, cone de 9 m.\nSó afeta aliados. Escolha entre abalado, atordoado, apavorado, alquebrado, cego, confuso, debilitado, enfeitiçado, enjoado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, paralisado, pasmo e surdo.", "expression": "2d8+4", "danos": null, "mp_cost": 6, "color": "#ffe27a", "area_kind": "cone", "area_size": 6, "sprite_url": "/sprites/magias/cone-energia.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 9 m", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+2 de cura", "custo": 2, "dados": "1d8+2", "repetivel": true},
    {"nome": "Levantar caídos", "custo": 4, "dados": "", "repetivel": false, "descricao": "Aliados com PV negativos vão a 0 antes da cura."},
    {"nome": "Todas as condições", "custo": 4, "dados": "", "repetivel": false, "descricao": "Remove todas as da lista."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Telecinesia", "resumo": "Mova uma criatura ou objeto com a mente, ou arremesse vários.", "description": "3º círculo. Padrão, alcance médio, sustentada ou instantânea (veja texto).\nForça contínua (sustentada): move uma criatura até Média ou um objeto de até 10 espaços por 6 m a cada rodada. Vontade anula. Cai se sair do alcance.\nEmpurrão violento (instantâneo): arremessa até 10 objetos próximos entre si (10 espaços no total). Quem é atingido sofre de 1 a 1d6 de impacto por espaço (Reflexos, metade). Também arremessa criaturas até Médias (Vontade evita): 1d6 a cada 3 m se baterem em algo.", "expression": null, "danos": null, "mp_cost": 6, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "médio", "alvo": "veja texto", "duracao": "sustentada ou instantânea (veja texto)", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Alvos maiores", "custo": 3, "dados": "", "repetivel": true, "descricao": "+1 categoria de tamanho, ou o dobro de espaços."},
    {"nome": "Objeto duro (10 espaços)", "custo": 0, "dados": "10d6", "repetivel": false, "descricao": "Rola 10d6.", "danos": [{"dados": "10d6", "tipo": "impacto"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Tentáculos de Trevas", "resumo": "Tentáculos agarram e esmagam quem estiver na área.", "description": "3º círculo. Padrão, alcance médio, esfera com 6 m de raio, cena.\nAo lançar e no início dos seus turnos, faça a manobra agarrar com Misticismo contra cada criatura na área. Se vencer, ela fica agarrada; se já estava, sofre 4d6. A área é terreno difícil e os tentáculos são imunes a dano.", "expression": "4d6", "danos": [{"dados": "4d6", "tipo": "trevas"}], "mp_cost": 6, "color": "#4b2a66", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/tentaculos.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "médio", "alvo": "esfera com 6 m de raio", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+3 m de raio", "custo": 2, "dados": "", "repetivel": true, "descricao": "Aumenta a área (ajuste o tamanho na barra do mapa)."},
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Transformação de Guerra", "resumo": "Você vira uma máquina de combate, mas não lança magias.", "description": "3º círculo. Padrão, pessoal, sustentada.\nRecebe +6 na Defesa, em ataque e em dano corpo a corpo, 30 PV temporários e proficiência em todas as armas.", "expression": null, "danos": null, "mp_cost": 6, "color": "#d1333f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espadas-cruzadas.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 nos bônus", "custo": 2, "dados": "", "repetivel": true, "descricao": "E mais 10 PV temporários."},
    {"nome": "Corpo metálico", "custo": 2, "dados": "", "repetivel": false, "descricao": "RD 10 e imunidade a atordoamento, cansaço, encantamento, metabolismo, trevas e veneno, sem precisar respirar. Componente: barra de adamante (T$ 100)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Viagem Arbórea", "resumo": "Entre numa árvore e saia por outra a até 1 km.", "description": "3º círculo. Ação completa, pessoal, cena.\nA árvore precisa ser maior que você e estar adjacente. Dentro dela, você percebe os arredores, mas não age. Sair, por ela ou por outra, é uma ação de movimento; entrar em mais uma custa ação de movimento e 1 PM. Se a árvore for destruída com você dentro, a magia acaba e você sofre 10d6 de impacto.", "expression": null, "danos": null, "mp_cost": 6, "color": "#5fae4a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-arvore.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "divina", "escola": "convocação", "execucao": "completa", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Levar o grupo", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, até 5 criaturas: entram numa planta Média ou maior e saem em outra igual a até 100 km, na direção escolhida.", "alvo": "varios"},
    {"nome": "Árvore destruída", "custo": 0, "dados": "10d6", "repetivel": false, "descricao": "Rola o dano.", "danos": [{"dados": "10d6", "tipo": "impacto"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Vidência", "resumo": "Observe alguém a qualquer distância por um espelho ou água.", "description": "3º círculo. Ação completa, alcance ilimitado, 1 criatura, sustentada. Vontade anula.\nVocê vê e ouve o alvo e cerca de 6 m ao redor dele. Se ele passar, a magia falha. Modificadores no teste dele: desconhecido +10; só ouviu falar +5; em outro plano +5; já o encontrou 0; tem um retrato –2; conhece bem –5; tem um pertence –5; tem parte do corpo –10.", "expression": null, "danos": null, "mp_cost": 6, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/olho-cacador.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 3, "tipo": "universal", "escola": "adivinhação", "execucao": "completa", "alcance": "ilimitado", "alvo": "1 criatura", "duracao": "sustentada", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Âncora Dimensional", "resumo": "Impede o alvo de se teletransportar ou viajar entre planos.", "description": "3º círculo. Padrão, alcance curto, 1 criatura ou objeto, cena.\nUm campo cor de esmeralda bloqueia qualquer movimento planar do alvo: Salto Dimensional, Teletransporte, viagem astral e a habilidade incorpóreo.", "expression": null, "danos": null, "mp_cost": 6, "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": "/sprites/projeteis/dardo-verde.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 3, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura ou objeto", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Criaturas em esfera de 3 m", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance médio, criaturas escolhidas numa esfera de 3 m de raio.", "alvo": "varios"},
    {"nome": "Fio de energia", "custo": 2, "dados": "", "repetivel": false, "descricao": "Prende o alvo a um ponto fixo: ele não se afasta mais de 3 m. O fio tem 20 PV e RD 20."},
    {"nome": "Corrente de energia", "custo": 4, "dados": "", "repetivel": false, "descricao": "Como o fio, mas com 20 PV e RD 40."},
    {"nome": "Proteger um cubo de 9 m", "custo": 4, "dados": "", "repetivel": false, "descricao": "Permanente: ninguém entra nem sai do cubo por movimento planar. Componente: chave de esmeralda (T$ 2.000).", "area": {"kind": "quadrado", "size": 6, "sprite_mode": "geral"}},
    {"nome": "Prender várias criaturas", "custo": 9, "dados": "", "repetivel": false, "descricao": "Alcance médio: um fio prende todos os escolhidos ao centro de uma esfera de 3 m de raio.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Alterar Memória", "resumo": "Muda ou apaga as memórias da última hora do alvo.", "description": "4º círculo. Padrão, toque, 1 criatura. Vontade anula.\nVocê entra na mente do alvo e altera ou apaga o que ele viveu na última hora.", "expression": null, "danos": null, "mp_cost": 10, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/encantamento.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Cone de 4,5 m", "custo": 2, "dados": "", "repetivel": false, "descricao": "Afeta todos num cone de 4,5 m a partir de você.", "area": {"kind": "cone", "size": 3, "sprite_url": "/sprites/magias/cone-energia.webp", "sprite_mode": "geral", "sprite_frames": 19}},
    {"nome": "Últimas 24 horas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcança as memórias do último dia."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Animar Objetos", "resumo": "Dá vida a objetos, que viram parceiros às suas ordens.", "description": "4º círculo. Padrão, alcance médio, até 8 objetos Minúsculos ou Pequenos, 4 objetos Médios, 2 objetos Grandes ou 1 objeto Enorme, cena.\nAnima até 8 objetos Minúsculos ou Pequenos, 4 Médios, 2 Grandes ou 1 Enorme, fora do limite de parceiros. Uma ação de movimento comanda os que estiverem no alcance.\nMinúsculo: For –3, Des 4, 5 PV; assassino ou combatente iniciante.\nPequeno: For –2, Des 2, 10 PV; combatente ou guardião iniciante.\nMédio: For 0, Des 1, 20 PV; combatente ou guardião veterano.\nGrande: For 2, Des 0, 40 PV; fortão, guardião ou montaria veterano.\nEnorme: For 4, Des –2, 80 PV; os mesmos tipos, mestre.\nFalham em testes opostos. Não afeta itens mágicos nem objetos carregados por outros.", "expression": null, "danos": null, "mp_cost": 10, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fadas.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "médio", "alvo": "até 8 objetos Minúsculos ou Pequenos, 4 objetos Médios, 2 objetos Grandes ou 1 objeto Enorme", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Permanente", "custo": 5, "dados": "", "repetivel": false, "descricao": "No máximo, metade do seu nível em objetos animados. Componente: prataria (T$ 1.000)."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Campo Antimagia", "resumo": "Barreira de 3 m de raio que suprime toda magia.", "description": "4º círculo. Padrão, pessoal, sustentada.\nA barreira acompanha você. Dentro dela, habilidades e itens mágicos param de funcionar, e criaturas convocadas somem até ela acabar. Criaturas mágicas entram, mas sem usar magia. Não é dissipada por outras magias. Artefatos e deuses maiores não são afetados.", "expression": null, "danos": null, "mp_cost": 10, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/antimagia.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": true, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Conceder Milagre", "resumo": "O alvo ganha um uso de uma magia sua de até 2º círculo.", "description": "4º círculo. Padrão, toque, 1 criatura, permanente até ser descarregada.\nEscolha uma magia que você conhece. O alvo a lança uma vez sem pagar o custo; melhorias saem dos PM dele. Até ele usar, você fica com –3 PM.", "expression": null, "danos": null, "mp_cost": 10, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/golpe-divino.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "encantamento", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "permanente até ser descarregada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia de 3º círculo", "custo": 4, "dados": "", "repetivel": false, "descricao": "A penalidade passa a –6 PM."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Conjurar Elemental", "resumo": "Um elemental Grande vira seu parceiro mestre.", "description": "4º círculo. Ação completa, alcance médio, parceiro elemental, sustentada.\nNasce de uma porção do elemento (uma tocha, para fogo). Obedece só a você, não conta no limite e tem dois tipos, ambos mestre: destruidor (usar custa só 2 PM) e um destes:\nAr (eletricidade): assassino, perseguidor ou vigilante.\nÁgua (frio): ajudante, guardião ou médico.\nFogo (fogo): atirador, combatente ou fortão.\nTerra (impacto): combatente, guardião ou montaria.", "expression": null, "danos": null, "mp_cost": 10, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/conjuracao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": {"nome": "Elemental", "quantidade": 1, "tamanho": 2, "imagem": null, "cor": null}, "circulo": 4, "tipo": "arcana", "escola": "convocação", "execucao": "completa", "alcance": "médio", "alvo": "parceiro elemental", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Elemental Enorme", "custo": 5, "dados": "", "repetivel": false, "descricao": "Recebe dois tipos da lista do elemento, além de destruidor.", "ajudante": {"tamanho": 3}},
    {"nome": "Um de cada elemento", "custo": 5, "dados": "", "repetivel": false, "descricao": "Quatro elementais; cada um ajuda você ou um aliado no alcance. Requer 5º círculo.", "ajudante": {"quantidade": 3}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar o Clima", "resumo": "Muda o tempo num raio de 2 km por 4d12 horas.", "description": "4º círculo. Ação completa, alcance 2 km, esfera com 2 km de raio, 4d12 horas.\nVocê cria qualquer condição: chuva, neve, vento, névoa. Os efeitos seguem as regras de clima do livro.", "expression": null, "danos": null, "mp_cost": 10, "color": "#f2a030", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/redemoinho.webp", "sprite_mode": "quadrado", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "transmutação", "execucao": "completa", "alcance": "2 km", "alvo": "esfera com 2 km de raio", "duracao": "4d12 horas", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Só druidas", "custo": 1, "dados": "", "repetivel": false, "descricao": "Raio de 3 km e duração de 1d4 dias."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Círculo da Restauração", "resumo": "Quem termina o turno no círculo recupera 3d8+3 PV e 1 PM.", "description": "4º círculo. Padrão, alcance curto, esfera com 3 m de raio, 5 rodadas.\nVale para criaturas vivas. Mortos-vivos e quem sofre dano por luz perdem PV e PM na mesma quantidade. Máximo de 5 PM por dia para cada criatura. Os dados são a cura de um turno.", "expression": "3d8+3", "danos": null, "mp_cost": 10, "color": "#f2c230", "area_kind": "esfera", "area_size": 2, "sprite_url": "/sprites/magias/luar.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "curto", "alvo": "esfera com 3 m de raio", "duracao": "5 rodadas", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1d8+1 de cura", "custo": 2, "dados": "1d8+1", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Cúpula de Repulsão", "resumo": "Um tipo de criatura não consegue chegar perto de você.", "description": "4º círculo. Padrão, pessoal, sustentada. Vontade anula.\nEscolha um tipo de criatura ou uma raça de humanoide. Para chegar a menos de 3 m de você, ela precisa passar em Vontade; se falhar, perde a ação e só tenta de novo na rodada seguinte. Não impede ataques à distância. Se você se aproximar delas, a cúpula se rompe.", "expression": null, "danos": null, "mp_cost": 10, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/campo-de-energia.webp", "sprite_mode": "quadrado", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": true, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Distância de 4,5 m", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Barrar ataques à distância", "custo": 5, "dados": "", "repetivel": false, "descricao": "Exigem o mesmo teste, ou são desviados. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Desintegrar", "resumo": "Raio verde: 10d12 de essência, e quem cai a 0 PV vira pó.", "description": "4º círculo. Padrão, alcance médio, 1 criatura ou objeto. Fortitude parcial.\nSe passar, o alvo sofre só 2d12. Nos dois casos, se o dano o deixar com 0 PV ou menos, ele é desintegrado.", "expression": "10d12", "danos": [{"dados": "10d12", "tipo": "essência"}], "mp_cost": 10, "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/explosao-azul.webp", "sprite_mode": "quadrado", "sprite_frames": 14, "projectile_url": "/sprites/projeteis/dardo-verde.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura ou objeto", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Alvo passou no teste", "custo": 0, "dados": "", "repetivel": false, "descricao": "Rola 2d12 no lugar de 10d12.", "dados_base": "2d12"},
    {"nome": "+2d12 de dano", "custo": 4, "dados": "2d12", "repetivel": true, "descricao": "Se o alvo passar, são só +1d12."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Duplicata Ilusória", "resumo": "Uma cópia sua, intangível, de onde saem suas magias.", "description": "4º círculo. Padrão, alcance médio, cópia ilusória, cena.\nA cópia repete o que você faz e diz. A cada turno, escolha ver e ouvir por ela ou por você. Magias de alcance toque ou maior podem sair dela. Para agir diferente de você, gaste uma ação de movimento. Quem interage testa Vontade para notar a ilusão. Some fora do alcance.", "expression": null, "danos": null, "mp_cost": 10, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/ilusao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": {"nome": "Duplicata", "quantidade": 1, "tamanho": 1, "imagem": "personagem", "cor": null}, "circulo": 4, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "médio", "alvo": "cópia ilusória", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 cópia", "custo": 3, "dados": "", "repetivel": true, "ajudante": {"quantidade": 1}},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Explosão Caleidoscópica", "resumo": "Luzes e sons que apagam ou atordoam, conforme o nível do alvo.", "description": "4º círculo. Padrão, alcance curto, esfera com 6 m de raio. Fortitude parcial.\nNível ou ND até 4: inconsciente; se passar, atordoado por 1d4 rodadas e enjoado pela cena.\nDe 5 a 9: atordoado por 1d4 rodadas e enjoado pela cena; se passar, atordoado por 1 rodada e enjoado por 1d4.\n10 ou mais: atordoado por 1 rodada e enjoado por 1d4; se passar, desprevenido e enjoado por 1 rodada.\nSó atordoa cada criatura uma vez por cena.", "expression": null, "danos": null, "mp_cost": 10, "color": "#ff6fb5", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/fadas.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "curto", "alvo": "esfera com 6 m de raio", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Forma Etérea", "resumo": "Você vira um fantasma: invisível, incorpóreo e livre para voar.", "description": "4º círculo. Ação completa, pessoal, sustentada.\nVocê e seu equipamento passam ao plano etéreo. Fica visível ou invisível com uma ação livre e se move em qualquer direção, mas só vê e ouve o mundo físico até 18 m. Não ataca nem lança magias em quem está nele; de lá, só abjuração e essência afetam você. Voltar gasta uma ação de movimento e encerra a magia. Em espaço ocupado, você é empurrado e sofre 1d6 de impacto a cada 1,5 m.", "expression": null, "danos": null, "mp_cost": 10, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/salto.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "transmutação", "execucao": "completa", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Levar criaturas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Toque, até 5 criaturas voluntárias de mãos dadas ao lançar. Requer 5º círculo.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Guardião Divino", "resumo": "Um orbe de luz com 100 pontos para curar aliados.", "description": "4º círculo. Padrão, alcance curto, elemental de luz invocado, cena ou até ser descarregado.\nO orbe é incorpóreo, imune a dano e ilumina como tocha. Uma vez por rodada, no seu turno, voa até 18 m e cura quem estiver em alcance curto: 1 PV por ponto, ou uma condição por 3 pontos (como abalado, atordoado, cego, enjoado, exausto, fraco, sangrando ou vulnerável). A magia acaba com os pontos.", "expression": null, "danos": null, "mp_cost": 10, "color": "#ffe27a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/orbe-de-luz.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": {"nome": "Guardião Divino", "quantidade": 1, "tamanho": 0.5, "imagem": null, "cor": null}, "circulo": 4, "tipo": "divina", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "elemental de luz invocado", "duracao": "cena ou até ser descarregado", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Ligação Sombria", "resumo": "O alvo sofre o mesmo dano e as condições que você sofrer.", "description": "4º círculo. Padrão, alcance longo, 1 criatura, 1 dia. Fortitude anula.\nUma marca igual surge nos dois. Cada vez que você sofrer dano ou condição, o alvo testa Fortitude ou sofre o mesmo. Acaba se ele chegar a 0 PV.", "expression": null, "danos": null, "mp_cost": 10, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-espiral.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "necromancia", "execucao": "padrão", "alcance": "longo", "alvo": "1 criatura", "duracao": "1 dia", "resistencia": "Fortitude anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Até a morte", "custo": 5, "dados": "", "repetivel": false, "descricao": "Continua mesmo com o alvo a 0 PV."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Manto do Cruzado", "resumo": "Manto divino: cura aliados com luz ou fere inimigos com trevas.", "description": "4º círculo. Padrão, pessoal, sustentada.\nA versão é escolhida ao aprender a magia e não muda.\nLuz: no início dos seus turnos, você e aliados em alcance curto curam 2d8 PV. Você fica imune a trevas, e seus ataques corpo a corpo causam +2d8 de luz.\nTrevas: no início dos seus turnos, inimigos em alcance curto sofrem 4d8 de trevas, e você cura metade desse dano.", "expression": "2d8", "danos": null, "mp_cost": 10, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/golpe-divino.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Manto de Trevas", "custo": 0, "dados": "4d8", "repetivel": false, "descricao": "Rola 4d8 no lugar da cura.", "dados_base": "", "danos": [{"dados": "4d8", "tipo": "trevas"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Marionete", "resumo": "Você controla o corpo do alvo.", "description": "4º círculo. Padrão, alcance médio, 1 criatura, sustentada. Fortitude anula.\nAo ser atingido e no início dos turnos dele, o alvo testa Fortitude: se passar, a magia acaba; se falhar, você comanda as ações físicas do turno. Ele continua consciente e fala com esforço, mas não lança magias. Exige linha de efeito; sem ela, o alvo fica paralisado.", "expression": null, "danos": null, "mp_cost": 10, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "sustentada", "resistencia": "Fortitude anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Muralha de Ossos", "resumo": "Muro de ossos afiados: 4d8 de corte e pode prender.", "description": "4º círculo. Padrão, alcance médio, muro de ossos, cena.\nO muro tem 15 m por 9 m, com 1,5 m de espessura, em qualquer forma. Ao surgir, quem está nele ou ao lado sofre 4d8 de corte e testa Reflexos ou fica agarrado. Soltar-se: ação padrão e Atletismo; falhar custa mais 4d8. Escalar: Atletismo e 4d8 a cada 3 m. Cada 3 m tem Defesa 8, 40 PV e redução 10 a corte, frio e perfuração.", "expression": "4d8", "danos": [{"dados": "4d8", "tipo": "corte"}], "mp_cost": 10, "color": "#e8e0c8", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/necromancia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 4, "tipo": "universal", "escola": "necromancia", "execucao": "padrão", "alcance": "médio", "alvo": "muro de ossos", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Maior", "custo": 3, "dados": "", "repetivel": true, "descricao": "+15 m de comprimento e +3 m de altura."},
    {"nome": "Esqueletos animados", "custo": 5, "dados": "", "repetivel": false, "descricao": "Quem começa o turno ao lado ou escalando testa Reflexos ou fica agarrado."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Mão Poderosa de Talude", "resumo": "Mão gigante que protege você, agarra, esmaga ou empurra.", "description": "4º círculo. Padrão, alcance médio, mão gigante de energia, sustentada.\nA mão Grande fica entre você e um oponente: cobertura leve (+5 na Defesa) contra ele, e nada a engana. Defesa 20, com seus PV e resistências. Com uma ação de movimento, muda de oponente ou:\nAgarra: Misticismo +10, sem dano.\nEsmaga: 2d6+10 de impacto em quem está agarrado.\nEmpurra: Misticismo +10, o mais longe que conseguir.", "expression": null, "danos": null, "mp_cost": 10, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": {"nome": "Mão de Talude", "quantidade": 1, "tamanho": 2, "imagem": null, "cor": null}, "circulo": 4, "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "médio", "alvo": "mão gigante de energia", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Esmagar", "custo": 0, "dados": "2d6+10", "repetivel": false, "descricao": "Rola o dano.", "danos": [{"dados": "2d6+10", "tipo": "impacto"}]},
    {"nome": "+1d6+5 no dano", "custo": 2, "dados": "1d6+5", "repetivel": true, "danos": [{"dados": "1d6+5", "tipo": "impacto"}]},
    {"nome": "Misticismo +20", "custo": 5, "dados": "", "repetivel": false, "descricao": "Em vez de +10. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Premonição", "resumo": "Uma vez por rodada, refaça um teste que acabou de fazer.", "description": "4º círculo. Padrão, pessoal, cena.\nO novo resultado vale, mesmo que seja pior.", "expression": null, "danos": null, "mp_cost": 10, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dado.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Mudar o destino alheio", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez disso, reação, alcance curto: 1 criatura refaz o teste que acabou de fazer. Vontade anula.", "alvo": "alvo", "aura": false},
    {"nome": "Um dia", "custo": 10, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Relâmpago Flamejante de Reynard", "resumo": "Uma mão em chamas, outra elétrica: 10d6 por disparo.", "description": "4º círculo. Duas rodadas, alcance médio, bolas de fogo e relâmpagos, sustentada. Reflexos reduz à metade.\nEnquanto sustentar, com uma ação de movimento dispare uma bola de fogo (10d6 de fogo, 6 m de raio) ou um relâmpago (10d6 de eletricidade, em linha). Com uma ação padrão e as duas mãos livres, faça o ataque misto: 20d12, metade de cada, em 9 m de raio, o que encerra a magia. O tempo de execução não pode ser reduzido.", "expression": "10d6", "danos": [{"dados": "10d6", "tipo": "fogo"}], "mp_cost": 10, "color": "#f07c1a", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/sol.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "evocação", "execucao": "duas rodadas", "alcance": "médio", "alvo": "bolas de fogo e relâmpagos", "duracao": "sustentada", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Relâmpago", "custo": 0, "dados": "10d6", "repetivel": false, "descricao": "Rola 10d6 de eletricidade em linha.", "area": {"kind": "linha", "size": 20, "sprite_url": "/sprites/magias/eletricidade.webp", "sprite_mode": "quadrado", "sprite_frames": 15}, "dados_base": "", "danos": [{"dados": "10d6", "tipo": "eletricidade"}]},
    {"nome": "Ataque misto", "custo": 0, "dados": "10d12+10d12", "repetivel": false, "descricao": "Rola 10d12 de fogo e 10d12 de eletricidade.", "area": {"kind": "esfera", "size": 6}, "dados_base": "", "danos": [{"dados": "10d12", "tipo": "fogo"}, {"dados": "10d12", "tipo": "eletricidade"}]},
    {"nome": "+1d6 nos disparos", "custo": 2, "dados": "1d6", "repetivel": true, "descricao": "Só para bola de fogo e relâmpago."},
    {"nome": "+2d12 no ataque misto", "custo": 2, "dados": "1d12+1d12", "repetivel": true, "descricao": "Só para o ataque misto.", "danos": [{"dados": "1d12", "tipo": "fogo"}, {"dados": "1d12", "tipo": "eletricidade"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Sonho", "resumo": "Entre no sonho de alguém, a qualquer distância, para conversar.", "description": "4º círculo. 10 minutos, alcance ilimitado, 1 criatura viva.\nDura até o alvo acordar. Se ele estiver desperto, você espera em transe, indefeso e alheio ao redor, e pode desistir quando quiser.", "expression": null, "danos": null, "mp_cost": 10, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/sono.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "adivinhação", "execucao": "10 minutos", "alcance": "ilimitado", "alvo": "1 criatura viva", "duracao": "veja texto", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true, "descricao": "Todos dividem o mesmo sonho com você.", "alvo": "varios"},
    {"nome": "Pesadelo", "custo": 2, "dados": "1d10", "repetivel": false, "descricao": "Vontade ou não recupera PV nem PM na noite, sofre o dano e acorda fatigado. O teste usa os modificadores de Vidência.", "danos": [{"dados": "1d10", "tipo": "trevas"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Talho Invisível de Edauros", "resumo": "Lâmina de ar em cone: 10d8 de corte e sangramento.", "description": "4º círculo. Padrão, pessoal, cone de 9 m. Fortitude parcial.\nQuem passa sofre metade e não sangra.", "expression": "10d8", "danos": [{"dados": "10d8", "tipo": "corte"}], "mp_cost": 10, "color": "#c9d6e8", "area_kind": "cone", "area_size": 6, "sprite_url": "/sprites/magias/cone-gelo.webp", "sprite_mode": "geral", "sprite_frames": 11, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 9 m", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d8 de dano", "custo": 2, "dados": "2d8", "repetivel": true},
    {"nome": "Lâminas seguidas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, sustentada: uma vez por rodada, com uma ação de movimento, 6d8 de corte em 1 alvo em alcance médio (Fortitude, metade).", "area": null, "alvo": "alvo", "dados_base": "6d8"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Terremoto", "resumo": "O chão se abre em 30 m de raio e atordoa todos.", "description": "4º círculo. Padrão, alcance longo, esfera com 30 m de raio, 1 rodada.\nQuem está no solo fica atordoado (uma vez por cena). O resto depende do lugar:\nCaverna: o teto cai, 12d6 e agarrado (Reflexos: metade e livre).\nConstrução: 200 de impacto nas estruturas; se ruir, vale a caverna.\nAberto: cada criatura rola um dado; se der ímpar, Reflexos ou cai numa fenda. Sair leva ação completa e Atletismo. No seu próximo turno elas se fecham e matam quem ficou.\nPenhasco: desaba numa distância igual à altura, com o efeito da caverna.\nÁgua: vira lamaçal; Reflexos ou fica agarrado.\nAgarrados sofrem 1d6 por rodada até se soltarem (ação completa e Atletismo).", "expression": "12d6", "danos": [{"dados": "12d6", "tipo": "impacto"}], "mp_cost": 10, "color": "#a07a3c", "area_kind": "esfera", "area_size": 20, "sprite_url": "/sprites/magias/rachadura.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "longo", "alvo": "esfera com 30 m de raio", "duracao": "1 rodada", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Viagem Planar", "resumo": "Viaje na hora para outro plano.", "description": "4º círculo. Ação completa, toque.\nVocê chega longe do ponto desejado: role 1d100 e multiplique por 10 km. Componente: forquilha de metal precioso (T$ 1.000); o metal define o plano, e alguns são raros.", "expression": null, "danos": null, "mp_cost": 10, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/portal.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 4, "tipo": "universal", "escola": "convocação", "execucao": "completa", "alcance": "toque", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Levar o grupo", "custo": 2, "dados": "", "repetivel": false, "descricao": "Até 5 criaturas voluntárias que você toque.", "alvo": "varios"},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Visão da Verdade", "resumo": "Veja através de escuridão, camuflagem, ilusão e transmutação.", "description": "4º círculo. Ação de movimento, pessoal, cena.\nA verdade aparece translúcida ou sobreposta.", "expression": null, "danos": null, "mp_cost": 10, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/olho-cacador.webp", "sprite_mode": "quadrado", "sprite_frames": 20, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 4, "tipo": "universal", "escola": "adivinhação", "execucao": "movimento", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura.", "alvo": "alvo"},
    {"nome": "Sentidos apurados", "custo": 1, "dados": "", "repetivel": false, "descricao": "+10 em Percepção."},
    {"nome": "Ouvir mentiras", "custo": 2, "dados": "", "repetivel": false, "descricao": "+10 em Intuição."},
    {"nome": "Através de paredes", "custo": 4, "dados": "", "repetivel": false, "descricao": "Barreiras de até 30 cm ficam translúcidas."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Alterar Destino", "resumo": "Reação: refaça uma resistência com +10 ou force um ataque a ser refeito com –10.", "description": "5º círculo. Reação, pessoal.\nVocê enxerga todos os desfechos de um evento. Role de novo um teste de resistência com +10 ou obrigue um inimigo a rolar de novo um ataque contra você com –10.", "expression": null, "danos": null, "mp_cost": 15, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/dado.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "adivinhação", "execucao": "reação", "alcance": "pessoal", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aprisionamento", "resumo": "Prende uma criatura para sempre, até uma condição que você define.", "description": "5º círculo. Ação completa, alcance curto, 1 criatura, permanente. Vontade anula.\nQuem passa no teste fica imune por uma semana. O preso não come, não respira, não envelhece e não é achado por adivinhação. Escolha a prisão (componente de T$ 1.000):\nAcorrentamento: paralisado por correntes no chão.\nContenção mínima: encolhido dentro de uma pedra preciosa.\nPrisão dimensional: preso num semiplano sem saída por teletransporte.\nSepultamento: numa esfera indestrutível no fundo da terra.\nSono eterno: dorme e não acorda.\nAo lançar, defina uma condição observável e possível que encerra a magia (o mestre aprova).", "expression": null, "danos": null, "mp_cost": 15, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/correntes.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "abjuração", "execucao": "completa", "alcance": "curto", "alvo": "1 criatura", "duracao": "permanente", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Aura Divina", "resumo": "Aura que protege aliados e enfraquece inimigos num raio de 9 m.", "description": "5º círculo. Padrão, pessoal, esfera com 9 m de raio, cena. Vontade parcial.\nVocê e os devotos do seu deus ficam imunes a encantamento e recebem +10 na Defesa e em resistências; os outros aliados recebem +5. Inimigo que entra na área: Vontade ou fica esmorecido, debilitado ou lento (você escolhe) até o fim da cena. Refaz o teste a cada entrada.", "expression": null, "danos": null, "mp_cost": 15, "color": "#f2c230", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/magias/guardioes.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "esfera com 9 m de raio", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 nos bônus", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Barragem Elemental de Vectorius", "resumo": "Quatro esferas de ácido, eletricidade, fogo e frio: 6d6 cada.", "description": "5º círculo. Padrão, alcance longo, 4 esferas elementais. Reflexos parcial.\nCada esfera pode ir para um ponto diferente e explode num raio de 12 m. Quem está em mais de uma faz um teste para cada. Quem falha também sofre:\nÁcido: vulnerável até o fim da cena.\nEletricidade: atordoado por 1 rodada, uma vez por cena.\nFogo: em chamas.\nFrio: lento até o fim da cena.\nOs dados somam as quatro esferas; o chat separa por tipo.", "expression": "6d6+6d6+6d6+6d6", "danos": [{"dados": "6d6", "tipo": "ácido"}, {"dados": "6d6", "tipo": "eletricidade"}, {"dados": "6d6", "tipo": "fogo"}, {"dados": "6d6", "tipo": "frio"}], "mp_cost": 15, "color": "#ff6a3d", "area_kind": "esfera", "area_size": 8, "sprite_url": "/sprites/magias/sol.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "longo", "alvo": "4 esferas elementais", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 em cada esfera", "custo": 5, "dados": "2d6+2d6+2d6+2d6", "repetivel": true, "danos": [{"dados": "2d6", "tipo": "ácido"}, {"dados": "2d6", "tipo": "eletricidade"}, {"dados": "2d6", "tipo": "fogo"}, {"dados": "2d6", "tipo": "frio"}]},
    {"nome": "Tudo vira essência", "custo": 5, "dados": "", "repetivel": false, "descricao": "Todo o dano passa a ser de essência. As condições continuam as mesmas."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Buraco Negro", "resumo": "Um vácuo puxa e engole tudo por 3 rodadas.", "description": "5º círculo. Ação completa, alcance longo, buraco negro, 3 rodadas. Fortitude parcial.\nNo início dos seus três turnos seguintes, todos em alcance longo do buraco (você também) fazem Fortitude ou caem e são puxados 30 m até ele. Segurar-se em algo fixo (ação de movimento) dá +2. Quem começa o turno no buraco gasta uma ação de movimento e testa Fortitude para se arrastar 1,5 m; se terminar o turno lá, some para sempre.", "expression": null, "danos": null, "mp_cost": 15, "color": "#5b3fa0", "area_kind": "quadrado", "area_size": 1, "sprite_url": "/sprites/magias/buraco-negro.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "universal", "escola": "convocação", "execucao": "completa", "alcance": "longo", "alvo": "buraco negro", "duracao": "3 rodadas", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Você fica imune", "custo": 5, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Chuva de Meteoros", "resumo": "Meteoros arrasam 18 m de lado: 15d6 de impacto e 15d6 de fogo.", "description": "5º círculo. Ação completa, alcance longo, quadrado com 18 m de lado. Reflexos parcial.\nSó a céu aberto. Quem falha fica caído e agarrado sob os escombros (sai com ação padrão e Atletismo). Quem passa sofre metade e evita as condições. A área vira terreno difícil, com poeira que dá camuflagem leve.", "expression": "15d6+15d6", "danos": [{"dados": "15d6", "tipo": "impacto"}, {"dados": "15d6", "tipo": "fogo"}], "mp_cost": 15, "color": "#f07c1a", "area_kind": "quadrado", "area_size": 12, "sprite_url": "/sprites/magias/meteoros.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "convocação", "execucao": "completa", "alcance": "longo", "alvo": "quadrado com 18 m de lado", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+2d6 de cada", "custo": 2, "dados": "2d6+2d6", "repetivel": true, "danos": [{"dados": "2d6", "tipo": "impacto"}, {"dados": "2d6", "tipo": "fogo"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Deflagração de Mana", "resumo": "Explosão de mana: 150 de essência em tudo a até 15 m.", "description": "5º círculo. Ação completa, pessoal, esfera com 15 m de raio. Fortitude parcial.\nNão rola dados: todos na área, menos você, sofrem 150 de essência, e os itens mágicos (exceto artefatos) viram mundanos. Quem passa sofre metade, e os itens voltam após 1 dia.", "expression": null, "danos": null, "mp_cost": 15, "color": "#4aa8ff", "area_kind": "esfera", "area_size": 10, "sprite_url": "/sprites/magias/antimagia.webp", "sprite_mode": "geral", "sprite_frames": 20, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "evocação", "execucao": "completa", "alcance": "pessoal", "alvo": "esfera com 15 m de raio", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+10 de dano", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Só quem você escolher", "custo": 5, "dados": "", "repetivel": false},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Fúria do Panteão", "resumo": "Tempestade sustentada: nevasca, raios, areia ou trovões.", "description": "5º círculo. Ação completa, alcance longo, cubo de 90 m, sustentada.\nNa nuvem, ataques à distância são impossíveis, conjurar é condição terrível e inimigos enxergam como na Névoa. Uma vez por turno, com uma ação de movimento, escolha:\nNevasca: 10d6 de frio (Fortitude, metade) e terreno difícil.\nRaios: até 6 inimigos, 10d8 de eletricidade (Reflexos, metade).\nSiroco: 10d6, metade corte e metade fogo, e sangrando (Fortitude reduz à metade e evita).\nTrovões: 10d6 de impacto e desprevenidos por 1 rodada (Fortitude reduz à metade e evita).\nA magia rola a nevasca; para outro efeito, escolha abaixo.", "expression": "10d6", "danos": [{"dados": "10d6", "tipo": "frio"}], "mp_cost": 15, "color": "#5a7bd8", "area_kind": "quadrado", "area_size": 60, "sprite_url": "/sprites/magias/nevasca.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "evocação", "execucao": "completa", "alcance": "longo", "alvo": "cubo de 90 m", "duracao": "sustentada", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Raios", "custo": 0, "dados": "10d8", "repetivel": false, "descricao": "Rola 10d8.", "dados_base": "", "danos": [{"dados": "10d8", "tipo": "eletricidade"}]},
    {"nome": "Siroco", "custo": 0, "dados": "5d6+5d6", "repetivel": false, "descricao": "Rola 5d6 de corte e 5d6 de fogo.", "dados_base": "", "danos": [{"dados": "5d6", "tipo": "corte"}, {"dados": "5d6", "tipo": "fogo"}]},
    {"nome": "Trovões", "custo": 0, "dados": "10d6", "repetivel": false, "descricao": "Rola 10d6 de impacto.", "dados_base": "", "danos": [{"dados": "10d6", "tipo": "impacto"}]},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Intervenção Divina", "resumo": "Peça um milagre ao seu deus.", "description": "5º círculo. Ação completa.\nSem sacrifício: cura todos os PV e condições de até 10 criaturas em alcance longo (também mortos-vivos), ou dissipa uma magia de até 4º círculo.\nCom sacrifício de 2 PM: cria um item mundano de até T$ 30.000; copia uma magia de até 4º círculo (componentes à parte); salva uma cidade de um desastre; ressuscita com 1 PV quem morreu há até 1 rodada em alcance longo; ou outro pedido que o mestre aceite.", "expression": null, "danos": null, "mp_cost": 15, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/golpe-divino.webp", "sprite_mode": "quadrado", "sprite_frames": 22, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "convocação", "execucao": "completa", "alcance": "veja texto", "alvo": "veja texto", "duracao": "veja texto", "resistencia": "veja texto", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Legião", "resumo": "Domina a mente de até 10 criaturas.", "description": "5º círculo. Padrão, alcance médio, até 10 criaturas, sustentada. Vontade parcial.\nOs alvos cumprem suas ordens, menos as claramente suicidas. Cada um refaz o teste no fim do próprio turno; quem passa se livra e fica abalado por 1 rodada.", "expression": null, "danos": null, "mp_cost": 15, "color": "#ff6fb5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-olho-mau.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "médio", "alvo": "até 10 criaturas", "duracao": "sustentada", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Lágrimas de Wynna", "resumo": "O alvo perde a capacidade de lançar magias arcanas.", "description": "5º círculo. Padrão, alcance curto, 1 criatura. Vontade parcial.\nDura até o fim da cena, ou 1 rodada se ele passar.", "expression": null, "danos": null, "mp_cost": 15, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/bolhas.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Esfera de 6 m de raio", "custo": 2, "dados": "", "repetivel": false, "descricao": "Afeta as criaturas escolhidas na área.", "area": {"kind": "esfera", "size": 4, "sprite_mode": "geral"}},
    {"nome": "Perda permanente", "custo": 5, "dados": "", "repetivel": false, "descricao": "Um dia de execução com o alvo em alcance curto, e sacrifício de 1 PM. Vontade no fim ou ele nunca mais lança magias arcanas. Se passar, pode ser alvo de novo no dia seguinte."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Possessão", "resumo": "Sua mente toma o corpo de outra criatura por 1 dia.", "description": "5º círculo. Padrão, alcance longo, 1 criatura, 1 dia. Vontade anula.\nSeu corpo fica inconsciente. Você usa sua ficha, com os atributos físicos e o deslocamento do alvo. Quem passa percebe e fica imune por um dia. Se o corpo possuído morrer, faça Vontade contra a sua própria CD: se passar e estiver no alcance, volta; se não, também morre. Voltar por vontade própria é ação livre.", "expression": null, "danos": null, "mp_cost": 15, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/olhos.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "longo", "alvo": "1 criatura", "duracao": "1 dia", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Habilidades do corpo", "custo": 5, "dados": "", "repetivel": false, "descricao": "Usa também as de raça e classe dele."},
    {"nome": "Saltar de corpo", "custo": 5, "dados": "", "repetivel": false, "descricao": "No alcance do seu corpo original, passa de um possuído para outro (Vontade anula)."},
    {"nome": "Permanente", "custo": 5, "dados": "", "repetivel": false, "descricao": "Destrói seu corpo. A cada dia, a criatura testa Vontade para voltar. Se o corpo morrer, pode tentar outro em alcance curto."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Projetar Consciência", "resumo": "Sua mente viaja até um lugar ou criatura conhecidos.", "description": "5º círculo. Padrão, local ou criatura conhecidos, sustentada.\nVocê vira uma forma invisível e incorpórea, que voa 18 m e vê, ouve e fala pela mente (com idioma em comum). Fica nos limites do lugar ou em alcance curto da criatura, que precisa estar no mesmo plano. Mostrar-se gasta uma ação de movimento.", "expression": null, "danos": null, "mp_cost": 15, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/estrela.webp", "sprite_mode": "quadrado", "sprite_frames": 25, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 5, "tipo": "universal", "escola": "adivinhação", "execucao": "padrão", "alcance": "ilimitado (veja texto)", "alvo": "local ou criatura conhecidos", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Lançar magias", "custo": 10, "dados": "", "repetivel": false, "descricao": "A projeção lança magias sem componente material que não sejam sustentadas. Abjuração e essência passam a afetá-la."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Reanimação Impura", "resumo": "Traz um morto recente de volta como morto-vivo obediente.", "description": "5º círculo. Ação completa, toque, 1 criatura, cena.\nA criatura precisa ter morrido nesta cena. Ela mantém memórias, habilidades e magias, fala e pensa, mas obedece a você cegamente. No fim da cena, volta a morrer. Se for destruída, não pode ser reanimada assim de novo.", "expression": null, "danos": null, "mp_cost": 15, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/necromancia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "aura": true, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "necromancia", "execucao": "completa", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Roubar a Alma", "resumo": "Arranca a alma do alvo e a prende num objeto.", "description": "5º círculo. Padrão, alcance curto, 1 criatura, permanente. Vontade parcial.\nQuem passa fica só abalado por 1 rodada. Quem falha cai inconsciente e inerte, sem envelhecer, mas o corpo ainda pode ser destruído. O objeto custa T$ 1.000 por nível ou ND do alvo e guarda uma única alma. Se ele for quebrado, a alma volta ao corpo, ou parte para os Mundos dos Deuses se não houver corpo. Lançar sacrifica 1 PM.", "expression": null, "danos": null, "mp_cost": 15, "color": "#6b4fa0", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-alma.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "universal", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "permanente", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Bateria de mana", "custo": 5, "dados": "", "repetivel": false, "descricao": "O objeto tem os mesmos PM do alvo; empunhando-o, você os usa em magias. Recupera PM por dia como em descanso normal."},
    {"nome": "Tomar o corpo", "custo": 10, "dados": "", "repetivel": false, "descricao": "Como reação, você possui o corpo vazio, como em Possessão."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Réquiem", "resumo": "Os alvos repetem o turno anterior, cada vez pior.", "description": "5º círculo. Ação completa, alcance curto, criaturas escolhidas, sustentada. Vontade anula.\nNo início dos próprios turnos, cada alvo testa Vontade ou repete as ações do turno anterior, com –5 acumulativo em testes por repetição (menos no teste contra esta magia). A ação repetida gasta PM e recursos, e quem resiste a ela tem um bônus igual à penalidade.", "expression": null, "danos": null, "mp_cost": 15, "color": "#b07cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-musica.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "varios", "efeito_tamanho": 2, "aura": true, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "ilusão", "execucao": "completa", "alcance": "curto", "alvo": "criaturas escolhidas", "duracao": "sustentada", "resistencia": "Vontade anula", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Segunda Chance", "resumo": "Asas de fênix: cura 200 PV e quase toda condição.", "description": "5º círculo. Padrão, toque, 1 criatura.\nRemove abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo e surdo.", "expression": null, "danos": null, "mp_cost": 15, "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/icone-coracao-alado.webp", "sprite_mode": "quadrado", "sprite_frames": 23, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 5, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "+20 PV", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Cinco criaturas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto, até 5 criaturas.", "alvo": "varios"},
    {"nome": "Trazer de volta", "custo": 5, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser uma criatura morta há até 1 rodada, que pode ser curada."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Semiplano", "resumo": "Cria uma dimensão particular de 30 m de lado.", "description": "5º círculo. Ação completa, alcance curto, semiplano com 30 m de lado, 1 dia.\nVocê entra com uma ação padrão e 10 PM. Levar quem estiver tocando custa 1 PM por criatura; objetos custam 1 PM (até Médio), 2 (Grande), 5 (Enorme) ou 10 (Colossal). Sair leva uma ação completa, para o ponto de onde veio (ou outro, com Viagem Planar). Você escolhe a aparência; há ar, luz e calor, e o resto você traz.", "expression": null, "danos": null, "mp_cost": 15, "color": "#7a6cff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/portal.webp", "sprite_mode": "quadrado", "sprite_frames": 27, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 4, "aura": false, "invocacao": null, "circulo": 5, "tipo": "arcana", "escola": "convocação", "execucao": "completa", "alcance": "curto", "alvo": "semiplano com 30 m de lado", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Labirinto", "custo": 2, "dados": "", "repetivel": false, "descricao": "Expulsa 1 criatura para um semiplano labiríntico. A cada rodada ela testa Investigação ou Sobrevivência, com +1 acumulativo, para escapar. Só Viagem Planar ajuda.", "alvo": "alvo"},
    {"nome": "Permanente", "custo": 5, "dados": "", "repetivel": false, "descricao": "Componente: maquete preciosa (T$ 5.000). Cada novo lançamento aumenta 30 m de lado."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]}
]$magias$::jsonb) as m(name text, resumo text, description text, expression text, danos jsonb, mp_cost int, color text, area_kind text, area_size int, sprite_url text, sprite_mode text, sprite_frames int, projectile_url text, efeito_em text, efeito_tamanho real, aura boolean, invocacao jsonb, melhorias jsonb, circulo smallint, tipo text, escola text, execucao text, alcance text, alvo text, duracao text, resistencia text, fonte text)
on conflict (name) do nothing;

-- 2. As magias que vieram do Tuk: só preenche o cabeçalho que estava vazio.
update public.magias g
set tipo = coalesce(g.tipo, m.tipo),
    escola = coalesce(g.escola, m.escola),
    execucao = coalesce(g.execucao, m.execucao),
    alcance = coalesce(g.alcance, m.alcance),
    alvo = coalesce(g.alvo, m.alvo),
    duracao = coalesce(g.duracao, m.duracao),
    resistencia = coalesce(g.resistencia, m.resistencia),
    fonte = coalesce(g.fonte, m.fonte)
from jsonb_to_recordset($magias$[
  {"name": "Adaga Mental", "tipo": "arcana", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano"},
  {"name": "Alterar Tamanho", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "curto", "alvo": "1 objeto", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Amedrontar", "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 animal ou humanoide", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano"},
  {"name": "Assassino Fantasmagórico", "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "longo", "alvo": "1 criatura", "duracao": "cena, até ser descarregada", "resistencia": "Vontade anula, Fortitude parcial", "fonte": "Jogo do Ano"},
  {"name": "Bola de Fogo", "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "esfera com 6 m de raio", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano"},
  {"name": "Campo de Força", "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Compreensão", "tipo": "universal", "escola": "adivinhação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura ou texto", "duracao": "cena", "resistencia": "Vontade anula (veja texto)", "fonte": "Jogo do Ano"},
  {"name": "Conjurar Monstro", "tipo": "arcana", "escola": "convocação", "execucao": "completa", "alcance": "curto", "alvo": "1 criatura conjurada", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Conjurar Mortos-Vivos", "tipo": "universal", "escola": "necromancia", "execucao": "completa", "alcance": "curto", "alvo": "6 mortos-vivos", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Controlar a Gravidade", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "médio", "alvo": "cubo de 12 m de lado", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Controlar o Tempo", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "veja texto", "alvo": "veja texto", "duracao": "veja texto", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Desejo", "tipo": "arcana", "escola": "transmutação", "execucao": "completa", "alcance": "veja texto", "alvo": "veja texto", "duracao": "veja texto", "resistencia": "veja texto", "fonte": "Jogo do Ano"},
  {"name": "Dissipar Magia", "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura ou 1 objeto mágico ou esfera com 3 m de raio", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Emular Magia", "tipo": "universal", "escola": "evocação", "execucao": "movimento", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Heróis de Arton"},
  {"name": "Engenho de Mana", "tipo": "arcana", "escola": "abjuração", "execucao": "padrão", "alcance": "médio", "alvo": "disco de energia com 1,5 m de diâmetro", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Explosão de Chamas", "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "pessoal", "alvo": "cone de 6 m", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano"},
  {"name": "Imagem Espelhada", "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Invulnerabilidade", "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Lança Ígnea de Aleph", "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano"},
  {"name": "Libertação", "tipo": "universal", "escola": "abjuração", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Mata-Dragão", "tipo": "arcana", "escola": "evocação", "execucao": "duas rodadas", "alcance": "pessoal", "alvo": "cone de 30 m", "duracao": "instantânea", "resistencia": "Reflexos reduz à metade", "fonte": "Jogo do Ano"},
  {"name": "Mente Divina", "tipo": "divina", "escola": "adivinhação", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Metamorfose", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Palavra Primordial", "tipo": "universal", "escola": "encantamento", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura com menos níveis que você", "duracao": "instantânea ou veja texto", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano"},
  {"name": "Queda Suave", "tipo": "arcana", "escola": "transmutação", "execucao": "reação", "alcance": "curto", "alvo": "1 criatura ou objeto Grande ou menor", "duracao": "até chegar ao solo ou cena, o que vier primeiro", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Raio do Enfraquecimento", "tipo": "arcana", "escola": "necromancia", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano"},
  {"name": "Raio Polar", "tipo": "arcana", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "Fortitude parcial", "fonte": "Jogo do Ano"},
  {"name": "Refúgio", "tipo": "arcana", "escola": "abjuração", "execucao": "completa", "alcance": "curto", "alvo": "domo com 6 m de raio", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Salto Dimensional", "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "curto", "alvo": "você", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Sombra Assassina", "tipo": "arcana", "escola": "ilusão", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "cena", "resistencia": "Vontade parcial", "fonte": "Jogo do Ano"},
  {"name": "Teletransporte", "tipo": "arcana", "escola": "convocação", "execucao": "padrão", "alcance": "toque", "alvo": "até 5 criaturas voluntárias", "duracao": "instantânea", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Toque da Morte", "tipo": "universal", "escola": "necromancia", "execucao": "padrão", "alcance": "toque", "alvo": "1 criatura", "duracao": "instantânea", "resistencia": "veja texto", "fonte": "Jogo do Ano"},
  {"name": "Velocidade", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "curto", "alvo": "1 criatura", "duracao": "sustentada", "resistencia": null, "fonte": "Jogo do Ano"},
  {"name": "Voo", "tipo": "arcana", "escola": "transmutação", "execucao": "padrão", "alcance": "pessoal", "alvo": "você", "duracao": "cena", "resistencia": null, "fonte": "Jogo do Ano"}
]$magias$::jsonb) as m(name text, tipo text, escola text, execucao text, alcance text, alvo text, duracao text, resistencia text, fonte text)
where g.name = m.name;

-- Engenho de Mana é arcana (Jogo do Ano); o 0027 a trouxe como divina, por causa da descrição do 0018. A do Tuk não muda.
update public.magias
set tipo = 'arcana', description = replace(description, '5º círculo. Magia divina. ', '5º círculo. ')
where name = 'Engenho de Mana' and tipo = 'divina';

-- 3. Consagrar e Cólera de Azgher estavam incompletas: recebem as regras, as melhorias e a imagem.
update public.magias g
set resumo = m.resumo,
    description = m.description,
    expression = m.expression,
    danos = nullif(m.danos, 'null'::jsonb),
    mp_cost = m.mp_cost,
    color = m.color,
    area_kind = m.area_kind,
    area_size = m.area_size,
    sprite_url = m.sprite_url,
    sprite_mode = m.sprite_mode,
    sprite_frames = m.sprite_frames,
    projectile_url = m.projectile_url,
    efeito_em = m.efeito_em,
    efeito_tamanho = m.efeito_tamanho,
    aura = m.aura,
    invocacao = nullif(m.invocacao, 'null'::jsonb),
    melhorias = m.melhorias,
    circulo = m.circulo,
    tipo = m.tipo,
    escola = m.escola,
    execucao = m.execucao,
    alcance = m.alcance,
    alvo = m.alvo,
    duracao = m.duracao,
    resistencia = m.resistencia,
    fonte = m.fonte
from jsonb_to_recordset($magias$[
  {"name": "Consagrar", "resumo": "Área sagrada: curas por luz têm efeito máximo.", "description": "1º círculo. Padrão, alcance longo, esfera com 9 m de raio, 1 dia.\nNa área, os PV curados por luz saem no máximo, assim como o dano desses efeitos em mortos-vivos (Curar Ferimentos cura 18 PV). Não funciona onde houver símbolo visível de outro deus. Anula Profanar.", "expression": null, "danos": null, "mp_cost": 1, "color": "#f2c230", "area_kind": "esfera", "area_size": 6, "sprite_url": "/sprites/areas/consagrar.png", "sprite_mode": "geral", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 1, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "longo", "alvo": "esfera com 9 m de raio", "duracao": "1 dia", "resistencia": null, "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Enfraquecer mortos-vivos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Mortos-vivos na área sofrem –2 em testes e na Defesa."},
    {"nome": "Mais –1 para mortos-vivos", "custo": 2, "dados": "", "repetivel": true, "descricao": "Limite: seu círculo máximo."},
    {"nome": "Permanente", "custo": 9, "dados": "", "repetivel": false, "descricao": "1 hora de execução. Componente: incenso e óleos (T$ 1.000). Requer 4º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]},
  {"name": "Cólera de Azgher", "resumo": "Clarão solar: 10d6 de fogo, cega e incendeia.", "description": "4º círculo. Padrão, alcance médio, esfera com 6 m de raio. Reflexos parcial.\nQuem falha fica cego por 1d4 rodadas e em chamas. Quem passa sofre metade e evita as condições. Contra mortos-vivos, o dano é 10d8.", "expression": "10d6", "danos": [{"dados": "10d6", "tipo": "fogo"}], "mp_cost": 10, "color": "#f2c230", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/sol.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "aura": false, "invocacao": null, "circulo": 4, "tipo": "divina", "escola": "evocação", "execucao": "padrão", "alcance": "médio", "alvo": "esfera com 6 m de raio", "duracao": "instantânea", "resistencia": "Reflexos parcial", "fonte": "Jogo do Ano",
   "melhorias": [
    {"nome": "Contra mortos-vivos", "custo": 0, "dados": "", "repetivel": false, "descricao": "Rola 10d8 no lugar de 10d6.", "dados_base": "10d8"},
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true, "descricao": "Contra mortos-vivos são +2d8: role à parte."},
    {"nome": "+6 m de raio", "custo": 2, "dados": "", "repetivel": true, "descricao": "Aumenta a área (ajuste o tamanho na barra do mapa)."},
    {"nome": "Dissipar necromancia", "custo": 5, "dados": "", "repetivel": false, "descricao": "Encerra as magias de necromancia ativas na área. Requer 5º círculo."},
    {"nome": "Magia Acelerada", "custo": 4, "dados": "", "repetivel": false}
   ]}
]$magias$::jsonb) as m(name text, resumo text, description text, expression text, danos jsonb, mp_cost int, color text, area_kind text, area_size int, sprite_url text, sprite_mode text, sprite_frames int, projectile_url text, efeito_em text, efeito_tamanho real, aura boolean, invocacao jsonb, melhorias jsonb, circulo smallint, tipo text, escola text, execucao text, alcance text, alvo text, duracao text, resistencia text, fonte text)
where g.name = m.name;

commit;

notify pgrst, 'reload schema';
