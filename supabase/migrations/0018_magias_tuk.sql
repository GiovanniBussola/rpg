-- Magias do Tuk (pedido do Giovanni). Aplicar depois do 0017_ajudantes_e_alvos.sql.
--
-- 33 magias novas mais as melhorias que faltavam na Bola de Fogo. Textos resumidos das regras de Tormenta20
-- (Emular Magia é de Heróis de Arton). mp_cost = custo do círculo; sort = círculo × 100 + ordem.
-- Pode rodar de novo: só cria as que faltam. Se não existir um personagem chamado Tuk, não faz nada.
-- Imagens: ver public/sprites/CREDITOS.md.

insert into public.habilidades
  (character_id, name, sort, mp_cost, expression, color, area_kind, area_size, sprite_url, sprite_mode, sprite_frames,
   projectile_url, efeito_em, efeito_tamanho, invocacao, description, melhorias)
select c.id, m.name, m.sort, m.mp_cost, m.expression, m.color, m.area_kind, m.area_size, m.sprite_url, m.sprite_mode, m.sprite_frames,
       m.projectile_url, m.efeito_em, m.efeito_tamanho, nullif(m.invocacao, 'null'::jsonb), m.description, m.melhorias
from jsonb_to_recordset($magias$[
  {"name": "Conjurar Monstro", "sort": 100, "mp_cost": 1, "expression": null, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/conjuracao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "invocacao": {"nome": "Monstro", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/monstro.webp", "cor": null}, "description": "1º círculo. Ação completa, alcance curto, sustentada.\nUm monstro Pequeno feito de energia aparece no ponto escolhido. Um por vez. 20 PV, Defesa igual à sua, For 2, Des 3, usa seus Reflexos e é imune a efeitos de Fortitude ou Vontade. Deslocamento 9 m, com uma ação de movimento por rodada a partir da próxima.\nSó age com ordem sua (ação padrão): Mover (o dobro do deslocamento), Atacar (2d4+2 de corte, impacto ou perfuração, adjacente) ou Lançar Magia (uma magia sua sai dele, gastando PM normalmente).",
   "melhorias": [
    {"nome": "Escalada ou natação", "custo": 1, "dados": "", "repetivel": false, "descricao": "Ganha escalada ou natação igual ao deslocamento."},
    {"nome": "+3 m de deslocamento", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Dano elemental", "custo": 1, "dados": "", "repetivel": false, "descricao": "O ataque passa a causar ácido, fogo, frio ou eletricidade."},
    {"nome": "+PV por tamanho", "custo": 2, "dados": "", "repetivel": true, "descricao": "+10 PV por categoria a partir de Pequeno (Pequeno +10, Médio +20, Grande +30, Enorme +40, Colossal +50)."},
    {"nome": "Tamanho Médio", "custo": 2, "dados": "", "repetivel": false, "descricao": "For 4, Des 3, 45 PV, deslocamento 12 m, ataque 2d6+6.", "ajudante": {"tamanho": 1}},
    {"nome": "Redução 5", "custo": 2, "dados": "", "repetivel": false, "descricao": "Redução 5 contra dois tipos de dano."},
    {"nome": "Arma de Sopro", "custo": 4, "dados": "", "repetivel": false, "descricao": "Nova ordem: por 1 PM, causa o dobro do dano do ataque num cone de 6 m (Reflexos reduz à metade)."},
    {"nome": "Tamanho Grande", "custo": 5, "dados": "", "repetivel": false, "descricao": "For 7, Des 2, 75 PV, deslocamento 12 m, ataque 4d6+10 com 3 m de alcance. Requer 2º círculo.", "ajudante": {"tamanho": 2}},
    {"nome": "Voo", "custo": 9, "dados": "", "repetivel": false, "descricao": "Voo igual ao dobro do deslocamento."},
    {"nome": "Imunidade", "custo": 9, "dados": "", "repetivel": false, "descricao": "Imune a dois tipos de dano."},
    {"nome": "Tamanho Enorme", "custo": 9, "dados": "", "repetivel": false, "descricao": "For 11, Des 1, 110 PV, deslocamento 15 m, ataque 4d8+15 com 4,5 m de alcance. Requer 4º círculo.", "ajudante": {"tamanho": 3}},
    {"nome": "Tamanho Colossal", "custo": 14, "dados": "", "repetivel": false, "descricao": "For 15, Des 0, 180 PV, deslocamento 15 m, ataque 4d12+20 com 9 m de alcance. Requer 5º círculo.", "ajudante": {"tamanho": 6}}
   ]},
  {"name": "Explosão de Chamas", "sort": 101, "mp_cost": 1, "expression": "2d6", "color": "#f07c1a", "area_kind": "cone", "area_size": 4, "sprite_url": "/sprites/magias/cone-fogo.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "1º círculo. Padrão, cone de 6 m, instantânea. Reflexos reduz à metade.\nUm leque de chamas sai das suas mãos e causa 2d6 de fogo em quem estiver na área.",
   "melhorias": [
    {"nome": "Acender objeto", "custo": 0, "dados": "", "repetivel": false, "descricao": "Alcance curto, 1 objeto, sem dano: acende vela, tocha ou fogueira, ou põe fogo num objeto inflamável com RD 0. Reflexos de quem o segura anula.", "truque": true, "dados_base": "", "area": null},
    {"nome": "+1d6 de dano", "custo": 1, "dados": "1d6", "repetivel": true},
    {"nome": "Em chamas", "custo": 1, "dados": "", "repetivel": false, "descricao": "Reflexos parcial: quem falha também fica em chamas; quem passa sofre metade."}
   ]},
  {"name": "Imagem Espelhada", "sort": 102, "mp_cost": 1, "expression": null, "color": null, "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "invocacao": {"nome": "Cópia", "quantidade": 3, "tamanho": 1, "imagem": "personagem", "cor": null}, "description": "1º círculo. Padrão, pessoal, cena.\nTrês cópias suas aparecem ao seu redor e você recebe +6 na Defesa. Cada ataque que erra você desfaz uma cópia e reduz o bônus em 2 (dispense o token dela). Só vale contra quem enxerga as cópias.",
   "melhorias": [
    {"nome": "+1 cópia", "custo": 2, "dados": "", "repetivel": true, "descricao": "Mais uma cópia e +2 na Defesa.", "ajudante": {"quantidade": 1}},
    {"nome": "Clarão", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem destrói uma cópia fica ofuscado por 1 rodada. Requer 2º círculo."}
   ]},
  {"name": "Adaga Mental", "sort": 103, "mp_cost": 1, "expression": "2d6", "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/atordoar.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": "/sprites/projeteis/adaga-mental.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "1º círculo. Padrão, alcance curto, 1 criatura. Vontade parcial.\nUma adaga imaterial atinge a mente do alvo: 2d6 psíquico e atordoado por 1 rodada (uma vez por cena). Se passar, sofre metade e não fica atordoado.",
   "melhorias": [
    {"nome": "Adaga invisível", "custo": 1, "dados": "", "repetivel": false, "descricao": "Sem gestos nem palavras (dá para lançar de armadura). Se falhar, o alvo não percebe que foi você."},
    {"nome": "Fincar a adaga", "custo": 2, "dados": "", "repetivel": false, "descricao": "Dura 1 dia: você sabe a direção e o lugar do alvo enquanto ele estiver no mesmo mundo."},
    {"nome": "+1d6 de dano", "custo": 2, "dados": "1d6", "repetivel": true}
   ]},
  {"name": "Compreensão", "sort": 104, "mp_cost": 1, "expression": null, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/compreensao.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 3, "invocacao": null, "description": "1º círculo. Padrão, toque, 1 criatura ou texto, cena. Vontade anula.\nVocê entende um texto em qualquer idioma, conversa com uma criatura inteligente sem idioma em comum ou percebe os sentimentos de uma não inteligente. Com uma ação de movimento, ouve os pensamentos de quem tocar (Vontade evita).",
   "melhorias": [
    {"nome": "Alcance curto", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "Criaturas escolhidas", "custo": 2, "dados": "", "repetivel": false, "descricao": "Alcance curto. Entende todas, mas ouve os pensamentos de uma por vez."},
    {"nome": "Vasculhar pensamentos", "custo": 2, "dados": "", "repetivel": false, "descricao": "1 criatura: procura uma informação na mente dela (Vontade anula). Requer 2º círculo."},
    {"nome": "Todos os idiomas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Pessoal: você fala, entende e escreve qualquer idioma. Requer 3º círculo."}
   ]},
  {"name": "Queda Suave", "sort": 105, "mp_cost": 1, "expression": null, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "1º círculo. Reação, alcance curto, 1 criatura ou objeto de até 200 kg.\nO alvo cai devagar, 18 m por rodada, e não sofre dano da queda. Num projétil em queda ou arremessado, reduz o dano à metade. Só funciona em queda livre. Dura até chegar ao chão ou o fim da cena.",
   "melhorias": [
    {"nome": "Levitar objeto", "custo": 0, "dados": "", "repetivel": false, "descricao": "Objeto Minúsculo (até 5 kg): com uma ação de movimento, leva-o até 4,5 m em qualquer direção.", "truque": true},
    {"nome": "Até 10 alvos", "custo": 2, "dados": "", "repetivel": false, "descricao": "Até 10 criaturas ou objetos adequados."},
    {"nome": "Alvo maior", "custo": 2, "dados": "", "repetivel": true, "descricao": "Aumenta em uma categoria o tamanho do alvo."}
   ]},
  {"name": "Raio do Enfraquecimento", "sort": 106, "mp_cost": 1, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/maldicao.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": "/sprites/projeteis/raio-purpura.webp", "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "1º círculo. Padrão, alcance curto, 1 criatura, cena. Fortitude parcial.\nUm raio púrpura drena as forças do alvo. Se falhar, fica fatigado; se passar, vulnerável. Lançar duas vezes no mesmo alvo não acumula.",
   "melhorias": [
    {"nome": "Toque púrpura", "custo": 0, "dados": "", "repetivel": false, "descricao": "Alcance toque, Fortitude anula: o alvo tocado fica fatigado.", "truque": true},
    {"nome": "Exausto", "custo": 2, "dados": "", "repetivel": false, "descricao": "Se falhar, fica exausto; se passar, fatigado. Requer 2º círculo."},
    {"nome": "Exausto, várias criaturas", "custo": 5, "dados": "", "repetivel": false, "descricao": "Como Exausto, em criaturas escolhidas. Requer 3º círculo."}
   ]},
  {"name": "Amedrontar", "sort": 107, "mp_cost": 1, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/medo.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "1º círculo. Padrão, alcance curto, 1 animal ou humanoide, cena. Vontade parcial.\nEnergias sombrias envolvem o alvo. Se falhar, fica apavorado por 1 rodada e depois abalado. Se passar, abalado por 1d4 rodadas.",
   "melhorias": [
    {"nome": "Pavor longo", "custo": 2, "dados": "", "repetivel": false, "descricao": "Quem falha fica apavorado por 1d4+1 rodadas."},
    {"nome": "Qualquer criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "O alvo passa a ser 1 criatura de qualquer tipo."},
    {"nome": "Todos no alcance", "custo": 5, "dados": "", "repetivel": false, "descricao": "Afeta todos os alvos válidos que você escolher no alcance."}
   ]},
  {"name": "Emular Magia", "sort": 200, "mp_cost": 3, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Movimento, pessoal, cena.\nVocê pode lançar uma única magia que tenha visto ser lançada em alcance curto desde a sua última rodada. Ela precisa ser de um tipo (arcana ou divina) e de um círculo a que você tenha acesso.",
   "melhorias": [
    {"nome": "Qualquer tipo", "custo": 1, "dados": "", "repetivel": false, "descricao": "A magia emulada pode ser arcana ou divina."}
   ]},
  {"name": "Alterar Tamanho", "sort": 201, "mp_cost": 3, "expression": null, "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Padrão, alcance curto, 1 objeto, 1 dia.\nAumenta ou diminui um item mundano em até três categorias de tamanho. Também pode deixá-lo rígido como pedra ou flexível como seda (sem mudar RD nem PV). Se for de uma criatura involuntária, Vontade anula.",
   "melhorias": [
    {"nome": "+1 alvo", "custo": 1, "dados": "", "repetivel": true},
    {"nome": "Aumentar criatura", "custo": 2, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura: aumenta uma categoria e recebe Força +2. Fortitude anula."},
    {"nome": "Diminuir criatura", "custo": 3, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura: diminui uma categoria e recebe Destreza +2. Fortitude anula. Requer 3º círculo."},
    {"nome": "Encolher de vez", "custo": 7, "dados": "", "repetivel": false, "descricao": "Toque, permanente, Fortitude anula: o alvo vira Minúsculo, com Força –5 e deslocamentos de 3 m. Requer 4º círculo."}
   ]},
  {"name": "Campo de Força", "sort": 202, "mp_cost": 3, "expression": null, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/campo-de-forca.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Padrão, pessoal, cena.\nUma película protetora dá 30 PV temporários a você (anote em PV temporário, na aba Mesa).",
   "melhorias": [
    {"nome": "Reação", "custo": 1, "dados": "", "repetivel": false, "descricao": "Em vez disso, RD 30 contra o próximo dano que sofrer."},
    {"nome": "Proteção 50", "custo": 3, "dados": "", "repetivel": false, "descricao": "Os PV temporários ou a RD passam a 50. Requer 3º círculo."},
    {"nome": "Proteção 70", "custo": 7, "dados": "", "repetivel": false, "descricao": "Os PV temporários ou a RD passam a 70. Requer 4º círculo."},
    {"nome": "Esfera imóvel", "custo": 7, "dados": "", "repetivel": false, "descricao": "Alcance curto, sustentada, outra criatura ou objeto solto até Enorme: nada passa pela esfera. Reflexos evita. Requer 4º círculo."},
    {"nome": "Esfera flutuante", "custo": 9, "dados": "", "repetivel": false, "descricao": "Como a esfera imóvel, mas você a move 9 m por rodada com uma ação livre. Requer 4º círculo."}
   ]},
  {"name": "Metamorfose", "sort": 203, "mp_cost": 3, "expression": null, "color": "#e8e8e8", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/fumaca.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2.5, "invocacao": null, "description": "2º círculo. Padrão, pessoal, cena.\nVocê e seu equipamento assumem a forma de outra criatura (+20 em Enganação para disfarce). Forma humanoide: pode mudar o tipo de dano das armas e uma categoria de tamanho. Outras formas: escolha uma Forma Selvagem do druida, mas sem falar, usar suas armas ou lançar magias.",
   "melhorias": [
    {"nome": "Sentidos", "custo": 1, "dados": "", "repetivel": false, "descricao": "Faro, visão na penumbra ou visão no escuro."},
    {"nome": "Percepção às cegas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Requer 3º círculo."},
    {"nome": "Outra criatura", "custo": 3, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura. Vontade anula."},
    {"nome": "Forma inofensiva", "custo": 3, "dados": "", "repetivel": false, "descricao": "Alcance médio, 1 criatura, Vontade anula: vira ovelha, sapo, pudim… Não ataca, fala nem lança magias, deslocamento 3 m, Defesa 10. Novo teste a cada turno. Requer 3º círculo."},
    {"nome": "Forma Selvagem Aprimorada", "custo": 5, "dados": "", "repetivel": false, "descricao": "Para formas não humanoides. Requer 3º círculo."},
    {"nome": "Forma Selvagem Superior", "custo": 9, "dados": "", "repetivel": false, "descricao": "Para formas não humanoides. Requer 4º círculo."},
    {"nome": "Mudar todo turno", "custo": 12, "dados": "", "repetivel": false, "descricao": "No início de cada turno, muda de forma de novo com uma ação livre. Requer 5º círculo."}
   ]},
  {"name": "Refúgio", "sort": 204, "mp_cost": 3, "expression": null, "color": "#c9d6e8", "area_kind": "esfera", "area_size": 4, "sprite_url": "/sprites/magias/domo.webp", "sprite_mode": "geral", "sprite_frames": 21, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Ação completa, alcance curto, 1 dia. Domo com 6 m de raio.\nUm domo imóvel, quase opaco por fora e transparente por dentro. Protege contra calor, frio e vento, mas não contra ataques. Quem está dentro tem camuflagem total contra ataques de fora. Descansar ali dá recuperação normal.",
   "melhorias": [
    {"nome": "Fumaça", "custo": 1, "dados": "", "repetivel": false, "descricao": "Quem está fora não vê nem ouve o interior, e magias de adivinhação são bloqueadas."},
    {"nome": "Cabana", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez do domo, uma cabana mobiliada para até 10 criaturas Médias (recuperação confortável). Porta e janelas 15 PV e RD 5; paredes 200 PV e RD 5."},
    {"nome": "Espaço extradimensional", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez do domo, uma caverna para até 10 criaturas, com a entrada desenhada num objeto fixo. Requer 3º círculo."},
    {"nome": "Mansão", "custo": 9, "dados": "", "repetivel": false, "descricao": "Em vez do domo, uma mansão extradimensional para até 100 criaturas, com servos (recuperação luxuosa). Requer 4º círculo."}
   ]},
  {"name": "Dissipar Magia", "sort": 205, "mp_cost": 3, "expression": null, "color": "#4aa8ff", "area_kind": "esfera", "area_size": 2, "sprite_url": "/sprites/magias/dissipar.webp", "sprite_mode": "geral", "sprite_frames": 16, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Padrão, alcance médio, 1 criatura, 1 objeto mágico ou esfera de 3 m de raio.\nTeste de Misticismo: encerra as magias ativas com CD igual ou menor que o resultado. Magias instantâneas não são afetadas. Num item mágico, ele vira mundano por 1d6 rodadas (Vontade anula).",
   "melhorias": [
    {"nome": "Disjunção", "custo": 12, "dados": "", "repetivel": false, "descricao": "Esfera de 9 m de raio: todas as magias na área acabam e os itens mágicos (menos os seus) viram mundanos por uma cena (Vontade evita). Requer 5º círculo.", "area": {"kind": "esfera", "size": 6}}
   ]},
  {"name": "Conjurar Mortos-Vivos", "sort": 206, "mp_cost": 3, "expression": null, "color": "#8fd14f", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/necromancia.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 1.5, "invocacao": {"nome": "Esqueleto", "quantidade": 6, "tamanho": 1, "imagem": "/sprites/ajudantes/esqueleto.webp", "cor": null}, "description": "2º círculo. Ação completa, alcance curto, sustentada.\nSeis esqueletos Médios aparecem perto do ponto escolhido. Cada um tem For 2, Des 2, 1 PV, Defesa 18 e falha em qualquer teste de resistência ou oposto. Com uma ação de movimento, você faz todos andarem (deslocamento 9 m); com uma ação padrão, cada um causa 1d6+2 de trevas a uma criatura adjacente.",
   "melhorias": [
    {"nome": "+1 morto-vivo", "custo": 2, "dados": "", "repetivel": true, "descricao": "Mais um token.", "ajudante": {"quantidade": 1}},
    {"nome": "Carniçais", "custo": 3, "dados": "", "repetivel": false, "descricao": "Em vez de esqueletos: For 3, Des 3, Defesa 27, 1d8+3 de trevas mais 1d8 PV por veneno; Fortitude ou paralisado por 1 rodada. Requer 3º círculo.", "ajudante": {"nome": "Carniçal", "imagem": "/sprites/ajudantes/carnical.webp"}},
    {"nome": "Sombras", "custo": 7, "dados": "", "repetivel": false, "descricao": "Em vez de esqueletos: Des 4, Defesa 35, incorpóreas (menos à luz do sol), 2d10 de trevas; Fortitude ou perde 1d4 PM. Requer 4º círculo.", "ajudante": {"nome": "Sombra", "imagem": "/sprites/ajudantes/sombra.webp"}}
   ]},
  {"name": "Velocidade", "sort": 207, "mp_cost": 3, "expression": null, "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/velocidade.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Padrão, alcance curto, 1 criatura, sustentada.\nO alvo ganha uma ação padrão ou de movimento a mais por turno. Ela não serve para lançar magias nem ativar engenhocas.",
   "melhorias": [
    {"nome": "Só movimento", "custo": 0, "dados": "", "repetivel": false, "descricao": "Dura a cena, mas a ação extra é só de movimento."},
    {"nome": "Criaturas escolhidas", "custo": 7, "dados": "", "repetivel": false, "descricao": "Todas as que você escolher no alcance. Requer 4º círculo."},
    {"nome": "Mente acelerada", "custo": 7, "dados": "", "repetivel": false, "descricao": "Pessoal: a ação extra também serve para lançar magias e ativar engenhocas. Requer 4º círculo."}
   ]},
  {"name": "Mente Divina", "sort": 208, "mp_cost": 3, "expression": null, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/mente-divina.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "2º círculo. Magia divina. Padrão, toque, 1 criatura, cena.\nO alvo recebe +2 em Inteligência, Sabedoria ou Carisma, à sua escolha. Não dá PV, PM nem perícias.",
   "melhorias": [
    {"nome": "Criaturas escolhidas", "custo": 3, "dados": "", "repetivel": false, "descricao": "Alcance curto."},
    {"nome": "+2 nos três", "custo": 3, "dados": "", "repetivel": false, "descricao": "+2 em Inteligência, Sabedoria e Carisma. Requer 3º círculo."},
    {"nome": "+4 no escolhido", "custo": 7, "dados": "", "repetivel": false, "descricao": "Requer 4º círculo."},
    {"nome": "+4 nos três", "custo": 12, "dados": "", "repetivel": false, "descricao": "+4 em Inteligência, Sabedoria e Carisma. Requer 5º círculo."}
   ]},
  {"name": "Salto Dimensional", "sort": 209, "mp_cost": 3, "expression": null, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/salto.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2.5, "invocacao": null, "description": "2º círculo. Padrão, alcance curto, pessoal, instantânea.\nVocê aparece em outro lugar no alcance, mesmo sem ver o destino. Clique no ponto de chegada e arraste seu token. Quem é transportado não age até a rodada seguinte. Se não houver espaço, surge na área livre mais próxima.",
   "melhorias": [
    {"nome": "Alcance médio", "custo": 1, "dados": "", "repetivel": false},
    {"nome": "+1 criatura", "custo": 1, "dados": "", "repetivel": true, "descricao": "Leva uma criatura voluntária que você esteja tocando."},
    {"nome": "Reação", "custo": 2, "dados": "", "repetivel": false, "descricao": "Em vez disso, +5 na Defesa e em Reflexos contra um ataque ou efeito, e depois salta 1,5 m."},
    {"nome": "Alcance longo", "custo": 3, "dados": "", "repetivel": false}
   ]},
  {"name": "Lança Ígnea de Aleph", "sort": 300, "mp_cost": 6, "expression": "4d6+4d6", "color": "#f07c1a", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/impacto-fogo.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": "/sprites/projeteis/lanca-ignea.webp", "efeito_em": "alvo", "efeito_tamanho": 3, "invocacao": null, "description": "3º círculo. Padrão, alcance médio, 1 criatura. Reflexos parcial.\nUm projétil de magma causa 4d6 de perfuração mais 4d6 de fogo e deixa o alvo em chamas, com 2d6 de fogo por rodada (role à parte). Se passar, sofre metade e não fica em chamas. Os respingos atingem quem está adjacente ao alvo.",
   "melhorias": [
    {"nome": "+2d6 de dano", "custo": 3, "dados": "2d6", "repetivel": true, "descricao": "+2d6 no dano inicial e +1d6 no dano das chamas."},
    {"nome": "Quatro dardos", "custo": 4, "dados": "", "repetivel": false, "descricao": "Em vez de uma lança, quatro dardos em alvos diferentes. Requer 4º círculo."}
   ]},
  {"name": "Teletransporte", "sort": 301, "mp_cost": 6, "expression": null, "color": "#4aa8ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/teletransporte.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 3, "invocacao": null, "description": "3º círculo. Padrão, toque, até 5 criaturas voluntárias, instantânea.\nLeva os alvos a até 1.000 km. Misticismo CD 20 (lugar familiar), 30 (já visitado) ou 40 (só descrito). Se falhar, surgem 1d10 × 10 km longe; por 5 ou mais, num lugar parecido, mas errado. Com 1 natural, a magia falha e você fica atordoado por 1d4 rodadas.",
   "melhorias": [
    {"nome": "+5 alvos", "custo": 2, "dados": "", "repetivel": true},
    {"nome": "Santuário", "custo": 2, "dados": "", "repetivel": false, "descricao": "Vai ao seu santuário preparado, sem teste nem limite de distância, no mesmo plano."},
    {"nome": "Círculo de teletransporte", "custo": 9, "dados": "", "repetivel": false, "descricao": "Ação completa, cena, sacrifício de 1 PM: um círculo de 1,5 m leva quem pisar nele a um lugar conhecido, em qualquer mundo, sem teste. Requer 5º círculo."}
   ]},
  {"name": "Voo", "sort": 302, "mp_cost": 6, "expression": null, "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "3º círculo. Padrão, pessoal, cena.\nVocê ganha voo 12 m e pode atacar e lançar magias normalmente no ar. Quando a magia acaba, você desce devagar até o chão.",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 1, "dados": "", "repetivel": false, "descricao": "Toque, 1 criatura."},
    {"nome": "Um dia", "custo": 4, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia. Requer 4º círculo."},
    {"nome": "Até 10 criaturas", "custo": 4, "dados": "", "repetivel": false, "descricao": "Alcance curto. Requer 4º círculo."}
   ]},
  {"name": "Assassino Fantasmagórico", "sort": 400, "mp_cost": 10, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/assassino.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "invocacao": {"nome": "Espectro", "quantidade": 1, "tamanho": 1, "imagem": "/sprites/ajudantes/sombra.webp", "cor": null}, "description": "4º círculo. Padrão, alcance longo, 1 criatura. Vontade anula, Fortitude parcial.\nUm espectro surge ao seu lado. Se a vítima falhar em Vontade, ele a persegue: 18 m por rodada, no fim do seu turno, incorpóreo e imune a magias (menos as que dissipam). Se terminar o turno ao lado dela, Fortitude: se passar, 6d6 de trevas (não reduz a menos de 0 PV); se falhar, –1 PV e sangrando. Some se a vítima ficar inconsciente ou sair do alcance longo dele.",
   "melhorias": []},
  {"name": "Raio Polar", "sort": 401, "mp_cost": 10, "expression": "10d8", "color": "#8fd3ff", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/gelo-explosao.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": "/sprites/projeteis/raio-de-gelo.webp", "efeito_em": "alvo", "efeito_tamanho": 3, "invocacao": null, "description": "4º círculo. Padrão, alcance médio, 1 criatura. Fortitude parcial.\nUm raio de gelo causa 10d8 de frio e prende o alvo num bloco de gelo (paralisado). Se passar, sofre metade e fica lento por 1 rodada. O bloco tem 20 PV, RD 10 e é vulnerável a fogo; com uma ação completa e Atletismo, o preso causa 10 de dano a ele.",
   "melhorias": [
    {"nome": "+2d8 de dano", "custo": 3, "dados": "2d8", "repetivel": true},
    {"nome": "Bola de gelo", "custo": 5, "dados": "", "repetivel": false, "descricao": "Atinge todos numa esfera de 6 m de raio.", "area": {"kind": "esfera", "size": 4, "sprite_url": "/sprites/magias/gelo.webp", "sprite_mode": "geral", "sprite_frames": 20}}
   ]},
  {"name": "Libertação", "sort": 402, "mp_cost": 10, "expression": null, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "4º círculo. Padrão, alcance curto, 1 criatura, cena.\nO alvo ignora tudo que impeça ou reduza seu deslocamento e fica imune a efeitos de movimento. Pode usar habilidades que exigem liberdade de movimentos mesmo de armadura ou escudo.",
   "melhorias": [
    {"nome": "Andar sobre líquidos", "custo": 2, "dados": "", "repetivel": false, "descricao": "O líquido ainda pode causar dano."},
    {"nome": "Escolher 20 em Atletismo", "custo": 2, "dados": "", "repetivel": false},
    {"nome": "Escolher 20 em Acrobacia", "custo": 2, "dados": "", "repetivel": false, "descricao": "Faz todas as manobras da perícia mesmo sem treinamento."},
    {"nome": "Até 5 criaturas", "custo": 5, "dados": "", "repetivel": false},
    {"nome": "Dissipar Aprisionamento", "custo": 5, "dados": "", "repetivel": false}
   ]},
  {"name": "Controlar a Gravidade", "sort": 403, "mp_cost": 10, "expression": null, "color": "#4aa8ff", "area_kind": "quadrado", "area_size": 8, "sprite_url": "/sprites/magias/gravidade.webp", "sprite_mode": "geral", "sprite_frames": 24, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "4º círculo. Padrão, alcance médio, cubo de 12 m, sustentada.\nEscolha um efeito (trocar custa uma ação padrão).\nAumentar: todo turno, Atletismo; quem passa fica fatigado, quem falha fica fatigado e caído.\nInverter: tudo cai para cima, até 12 m; um teto causa 1d6 de impacto por 1,5 m. Reflexos para se agarrar.\nReduzir: criaturas e objetos até Médios flutuam com voo 6 m, +20 em Atletismo para escalar e saltar e –2 em ataques.",
   "melhorias": []},
  {"name": "Desejo", "sort": 500, "mp_cost": 15, "expression": null, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/desejo.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 5, "invocacao": null, "description": "5º círculo. Ação completa.\nSem sacrifício: dissipa uma magia de até 4º círculo, transporta até 10 criaturas voluntárias em alcance longo a qualquer lugar ou refaz um teste da última rodada.\nCom sacrifício de 2 PM: cria um item mundano de até T$ 30.000, duplica uma magia de até 4º círculo, dá +1 num atributo (uma vez cada) ou algo ainda maior, a critério do mestre. Cuidado com o que deseja!",
   "melhorias": []},
  {"name": "Palavra Primordial", "sort": 501, "mp_cost": 15, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/palavra.webp", "sprite_mode": "quadrado", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 4, "invocacao": null, "description": "5º círculo. Padrão, alcance curto, 1 criatura com menos níveis que você. Vontade parcial.\nEscolha uma palavra.\nAtordoar: atordoado por 1d4+1 rodadas (uma vez por cena); se passar, desprevenido por 1d4 rodadas.\nCegar: cego; se passar, ofuscado por 1d4 rodadas.\nMatar: morre. Com mais da metade dos PV, também faz Fortitude. Se passar em qualquer um, perde 10d8 PV e fica sangrando.",
   "melhorias": [
    {"nome": "Matar: rolar 10d8", "custo": 0, "dados": "10d8", "repetivel": false, "descricao": "Marque se o alvo passou no teste, para rolar os PV perdidos."}
   ]},
  {"name": "Controlar o Tempo", "sort": 502, "mp_cost": 15, "expression": null, "color": "#f2c230", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "5º círculo. Padrão, alcance curto.\nCongelar: uma bolha do seu tamanho dá 2 turnos extras; você e seus efeitos não saem dela.\nSaltar: você e até 5 criaturas voluntárias vão de 1 a 24 horas para o futuro, no mesmo lugar.\nVoltar: a rodada anterior é desfeita (menos o PM desta magia) e só você se lembra. Os outros repetem as mesmas ações, a menos que você interfira.",
   "melhorias": []},
  {"name": "Mata-Dragão", "sort": 503, "mp_cost": 15, "expression": "20d12", "color": "#8fd3ff", "area_kind": "cone", "area_size": 20, "sprite_url": "/sprites/magias/cone-energia.webp", "sprite_mode": "geral", "sprite_frames": 19, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "5º círculo. Execução de 2 rodadas, cone de 30 m. Reflexos reduz à metade.\nDepois de longos cânticos, uma carga de energia causa 20d12 de essência em criaturas, construções e objetos livres na área. Cada 12 natural nos dados de dano soma mais 1d12 (role à parte).",
   "melhorias": [
    {"nome": "+1d12 de dano", "custo": 1, "dados": "1d12", "repetivel": true}
   ]},
  {"name": "Toque da Morte", "sort": 504, "mp_cost": 15, "expression": "10d8+10", "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/morte.webp", "sprite_mode": "quadrado", "sprite_frames": 28, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "5º círculo. Padrão, toque, 1 criatura. Fortitude parcial.\nO alvo sofre 10d8+10 de trevas. Se estiver com menos da metade dos PV, faz Fortitude: se passar, sofre o dano normal; se falhar, fica com –10 PV.",
   "melhorias": [
    {"nome": "Raio púrpura", "custo": 2, "dados": "", "repetivel": false, "descricao": "O alcance passa a curto."},
    {"nome": "Inimigos no alcance", "custo": 10, "dados": "", "repetivel": false, "descricao": "Alcance curto, em todos os inimigos no alcance."}
   ]},
  {"name": "Engenho de Mana", "sort": 505, "mp_cost": 15, "expression": null, "color": "#f2c230", "area_kind": "quadrado", "area_size": 1, "sprite_url": "/sprites/magias/engenho.webp", "sprite_mode": "geral", "sprite_frames": 26, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": null, "description": "5º círculo. Magia divina. Padrão, alcance médio, sustentada.\nUm disco de energia de 1,5 m, imune a dano e imóvel, tenta anular toda magia lançada em alcance médio dele (menos as suas) com seu teste de Misticismo. Se vencer, absorve os PM gastos, e você pode usá-los para lançar magias enquanto estiver no alcance do disco.",
   "melhorias": [
    {"nome": "Acompanha você", "custo": 1, "dados": "", "repetivel": false, "descricao": "O disco flutua atrás de você, sempre adjacente."},
    {"nome": "Um dia", "custo": 4, "dados": "", "repetivel": false, "descricao": "A duração passa a 1 dia."}
   ]},
  {"name": "Sombra Assassina", "sort": 506, "mp_cost": 15, "expression": null, "color": "#9b5de5", "area_kind": null, "area_size": null, "sprite_url": null, "sprite_mode": "quadrado", "sprite_frames": 1, "projectile_url": null, "efeito_em": "alvo", "efeito_tamanho": 2, "invocacao": {"nome": "Sombra do alvo", "quantidade": 1, "tamanho": 1, "imagem": null, "cor": "#1b1b22"}, "description": "5º círculo. Padrão, alcance curto, 1 criatura, cena. Vontade parcial.\nUma silhueta do alvo surge ligada a ele e o segue. Sempre que ele faz uma ação hostil, a sombra faz a mesma ação contra ele, com as mesmas estatísticas e rolagens. Ela pode ser atacada e some com 0 PV. Se passar no teste, ela some no fim do turno do alvo.",
   "melhorias": [
    {"nome": "Criaturas escolhidas", "custo": 10, "dados": "", "repetivel": false, "descricao": "Ajuste abaixo quantas sombras aparecem."}
   ]},
  {"name": "Invulnerabilidade", "sort": 507, "mp_cost": 15, "expression": null, "color": "#3ddc84", "area_kind": null, "area_size": null, "sprite_url": "/sprites/magias/invulneravel.webp", "sprite_mode": "quadrado", "sprite_frames": 30, "projectile_url": null, "efeito_em": "voce", "efeito_tamanho": 2, "invocacao": null, "description": "5º círculo. Padrão, pessoal, cena.\nEscolha uma proteção.\nMental: imune a abalado, alquebrado, apavorado, atordoado, confuso, esmorecido, fascinado, frustrado, pasmo, encantamento e ilusão.\nFísica: imune a atordoado, cego, debilitado, enjoado, envenenado, exausto, fatigado, fraco, lento, ofuscado, paralisado, acertos críticos, ataques furtivos e doenças.",
   "melhorias": [
    {"nome": "Outra criatura", "custo": 5, "dados": "", "repetivel": false, "descricao": "Alcance curto, 1 criatura."}
   ]}
]$magias$::jsonb) as m(
  name text, sort int, mp_cost int, expression text, color text, area_kind text, area_size int, sprite_url text, sprite_mode text,
  sprite_frames int, projectile_url text, efeito_em text, efeito_tamanho real, invocacao jsonb, description text, melhorias jsonb)
join public.characters c on c.name = 'Tuk'
where not exists (select 1 from public.habilidades h where h.character_id = c.id and lower(h.name) = lower(m.name));

-- Bola de Fogo já existia: ganha as melhorias que faltavam e entra na ordem dos círculos.
update public.habilidades h
set sort = 299,
    description = '2º círculo. Padrão, alcance médio, esfera de 6 m de raio. Reflexos reduz à metade.' || chr(10) ||
                  'Uma explosão causa 6d6 de fogo em todas as criaturas e objetos livres na área.',
    melhorias = $melhorias$[
    {"nome": "+2d6 de dano", "custo": 2, "dados": "2d6", "repetivel": true},
    {"nome": "Esfera flamejante", "custo": 2, "dados": "", "repetivel": false, "descricao": "Dura a cena: em vez da explosão, uma esfera de 1,5 m causa 3d6 a quem estiver no mesmo espaço (uma vez por rodada). Voa 9 m com uma ação de movimento e apaga com água.", "dados_base": "3d6", "area": {"kind": "quadrado", "size": 1, "sprite_url": "/sprites/magias/esfera-flamejante.webp", "sprite_mode": "geral", "sprite_frames": 20}},
    {"nome": "Pedra flamejante", "custo": 3, "dados": "", "repetivel": false, "descricao": "Dura 1 dia ou até detonar: uma pedra que explode como reação ou arremessada (alcance curto), com o dano e a área da magia."}
  ]$melhorias$::jsonb
from public.characters c
where c.id = h.character_id and c.name = 'Tuk' and h.name = 'Bola de Fogo';
