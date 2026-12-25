import { idDe, type Livro } from './livros'

/**
 * Distinções (Heróis de Arton, cap. 2; Deuses de Arton, cap. 2): grupos em que o personagem é admitido durante o jogo.
 * Quem entra ganha a marca e, do 5º nível em diante, pode escolher os poderes dela no lugar de poderes gerais ou de classe.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam os `id`, que saem dos nomes: mudar um nome perde a escolha de quem já a fez.
 */

export type PoderDistincao = { id: string; nome: string; pagina: number; texto: string; pre: string[]; tormenta?: boolean; varias?: boolean; pede?: string }
export type Distincao = {
  id: string
  nome: string
  livro: Livro
  /** Página em que a distinção começa; a admissão vem logo depois. */
  pagina: number
  /** Página da marca. */
  paginaMarca: number
  /** Nome e resumo da habilidade recebida ao entrar. */
  marca: [nome: string, texto: string]
  /** Escolha que a marca pede. */
  pede?: string
  poderes: PoderDistincao[]
}

type Extra = { p?: number; tormenta?: boolean; varias?: boolean; pede?: string }
/** `pre` separado por ";", no formato lido por `requisitos` (`personagem.ts`). */
type Linha = [nome: string, texto: string, pre: string, extra?: Extra]
type Dados = [nome: string, pagina: number, paginaMarca: number, marca: [string, string], poderes: Linha[], pede?: string]

const REPETIDA = 'Se aprender de novo, ela custa −1 PM.'
const T: Extra = { tormenta: true }

// Heróis de Arton ---------------------------------------------------------------------------------------------------

const HEROIS: Dados[] = [
  ['Aeronauta Goblin', 106, 107, ['Combate Aéreo', 'Uma ação de movimento a mais por rodada, só para pilotar a sua aeronave. Atira e lança magias a bordo sem penalidade.'], [
    ['Cabeça nas Nuvens', 'Pilotando uma aeronave, +1 em perícias, no dano e na CD, e mais 1 a cada dois outros poderes da distinção.', 'Int 2; Treinado em Ofício (artesão); Treinado em Pilotagem'],
    ['Engenharia Aeronáutica', 'Fabrica ornitópteros superiores e acopla até duas engenhocas neles, fora do seu limite. Só funcionam com você pilotando.', 'Cabeça nas Nuvens; Engenhoqueiro'],
    ['Estou Bem, Pessoal!', 'Redução de fogo e impacto 5, e metade do dano de queda.', 'Cabeça nas Nuvens'],
    ['Manobras Defensivas', 'Soma a Inteligência na Defesa da aeronave que pilota. Quando você ou ela sofre dano, 2 PM para descontar dele o resultado de um teste de Pilotagem.', 'Treinado em Reflexos; Estou Bem, Pessoal!', { p: 108 }],
    ['Senhor dos Céus', 'Uma vez por rodada, pilotando, 3 PM por uma ação padrão a mais.', 'Manobras Defensivas; Ter derrotado cinco aeronaves ou inimigos voadores, pilotando', { p: 108 }],
  ]],
  ['Algoz da Tormenta', 109, 111, ['Servo e Senhor', 'Imune à Insanidade da Tormenta, a medo e a efeitos mentais, menos os do lorde a quem serve.'], [
    ['Lar Infernal', 'Imune aos efeitos de áreas de Tormenta. Dentro delas, +5 em perícias e descanso luxuoso.', '2 poderes da Tormenta', T],
    ['Abraçar Anticriação', 'Vira um monstro lefeu, com todas as habilidades deles. A Insanidade que causa tira 1d6 PM por poder da distinção.', 'General Rubro; 17º nível', T],
    ['Ataque Corrupto', 'Os seus ataques contam como de matéria vermelha, sem prejudicar você. A cada dois outros poderes da distinção, +1d6 nesse dano.', 'Treinado em Luta ou Pontaria; Lar Infernal', T],
    ['Desprezo Profano', 'Resistência a magia +1 por poder da distinção. Lança Dissipar Magia, sem ser magia, com Vontade no lugar de Misticismo.', 'Treinado em Vontade; Ataque Corrupto; Não ser devoto, a não ser de Aharadak', T],
    ['General Rubro', 'Lefeu de ND menor que o seu nível são prestativos, e quem foi tocado pela Tormenta fica enfeitiçado ao ver você (Vontade evita). Um parceiro que já tenha vira também aberrante iniciante.', 'Desprezo Profano; 11º nível', T],
  ]],
  ['Amazona', 112, 114, ['Armadura das Amazonas', 'Sem armadura pesada, +2 na Defesa.'], [
    ['Predadora', 'Ação de movimento e 2 PM: até o fim da cena, +1 em perícias e no dano contra um inimigo em alcance médio e outros do mesmo tipo. Cada outro poder da distinção deixa pagar +1 PM por mais 1.', 'Treinado em Sobrevivência'],
    ['Bênção de Hippion', 'Um cavalo de guerra veterano como parceiro. Se já tinha montaria de outra habilidade, ela dá +2 em Destreza.', 'Ginete; Predadora'],
    ['Arquearia Montada', 'Os bônus de ataque e dano da montaria valem também à distância.', 'Bênção de Hippion'],
    ['Estilo da Amazona', 'Uma vez por rodada, ao atacar corpo a corpo com uma mão livre ou de escudo leve, 2 PM por um ataque a mais com arma de arremesso.', 'Estilo de Arremesso; Predadora'],
    ['Nunca Ceder', 'Falhou numa resistência contra um inimigo: 2 PM para repetir, com +1 por poder da distinção. Uma vez por efeito.', 'Estilo da Amazona'],
    ['Rainha Amazona', '+1 em Carisma, e o bônus de Predadora vale também como redução de dano contra o tipo escolhido.', 'Arquearia Montada; Nunca Ceder; Ter realizado um grande feito pelas amazonas'],
  ]],
  ['Armadilheiro Mestre', 115, 116, ['Armadilheiro Experiente', '+2 em testes ligados a armadilhas, inclusive para resistir a elas. Recupera 1 PM ao desarmar uma que não seja sua.'], [
    ['Armadilha Instantânea', 'Duas armadilhas, de caçador ou de armadilheiro (lista na p. 117), mais uma a cada poder novo da distinção. Monta em qualquer lugar e pode usar Inteligência na CD.', 'Treinado em Ladinagem; Treinado em Ofício (artesão)', { pede: 'Quais armadilhas?' }],
    ['Armadilha Distante', '1 PM para montar a armadilha em um espaço vazio em alcance curto.', 'Des 1; Armadilha Instantânea', { p: 117 }],
    ['Armadilha Furtiva', '+5 na CD das suas armadilhas, e o dano do seu Ataque Furtivo entra no delas.', 'Armadilha Instantânea; Ataque Furtivo', { p: 117 }],
    ['Armadilha Recarregável', 'Quando uma armadilha sua dispara em alcance médio, 1 PM para rearmá-la no seu próximo turno.', 'Armadilha Instantânea', { p: 117 }],
    ['Aumentar Complexidade', 'Soma a Inteligência no dano e na CD das armadilhas, que ocupam 4,5 m de lado e disparam por ação livre em alcance médio.', 'Armadilha Instantânea', { p: 117 }],
    ['Tripla Ameaça', '10 PM para montar até três armadilhas de uma vez, em pontos diferentes em alcance curto.', 'Aumentar Complexidade', { p: 117 }],
  ]],
  ['Arqueiro de Lenórienn', 118, 120, ['O Arco Arcano', 'O seu arco vira arcano: conta também como um item esotérico à escolha e aceita melhorias e encantos dos dois. Se o perder, um ritual de um dia e T$ 100 fazem outro.'], [
    ['Energizar Arco', `Aprende Arma Mágica e a lança no arco com ação de movimento. ${REPETIDA}`, 'Treinado em Misticismo; Treinado em Pontaria; Habilidade Magias; Foco em Arma (arco)'],
    ['Chuva de Flechas', 'Ação padrão e 2 PM: um só ataque com o arco vale contra vários inimigos ao alcance, até o seu atributo-chave de magias arcanas.', 'Energizar Arco; Magias de 3º círculo'],
    ['Encantar Flechas', 'Ganha 20 flechas mágicas menores e passa a fabricá-las. Com magias de 3º e 4º círculo, faz também as médias e as maiores. Gastar o pacote todo devolve os PM sacrificados.', 'Treinado em Ofício (armeiro); Energizar Arco; Magias de 2º círculo'],
    ['Flecha da Morte', 'Um dia e T$ 100 criam uma flecha com um dado a mais de dano e +2 na ameaça e na CD das magias que leva. Os bônus sobem 1 a cada dois outros poderes da distinção, que também limitam quantas você tem.', 'Encantar Flechas; Ter feito um crítico com arco em cada tipo de criatura'],
    ['Flecha de Toque', 'Magias que incluem um ataque corpo a corpo podem ir numa flecha do arco arcano.', 'Energizar Arco'],
    ['Flecha Explosiva', 'Aprimoramento para magias de área, +2 PM: um disparo do arco arcano leva a magia, que explode no alvo atingido.', 'Flecha de Toque'],
    ['Flecha Fantasma', 'Ao atirar, 2 PM: +5 no ataque, e ignora cobertura leve e 20 pontos de redução de dano.', 'Energizar Arco; Forma Etérea'],
  ]],
  ['Bruxo da Tormenta', 121, 123, ['Insanidade Controlada', 'Ao lançar magia, recebe pontos de insanidade (PI) até o círculo dela, e cada um paga 1 PM. O limite de PI é 5 por poder da Tormenta: passar da metade frustra, e chegar ao limite alquebra e esmorece.'], [
    ['Conjuração Insana', 'Ao lançar magia, recebe PI até o número de poderes da distinção: +1 na CD por ponto.', 'Int 2; Mago ou Bruxo; 1 poder da Tormenta'],
    ['Corromper Magia', 'Em magia de dano, recebe PI até o número de poderes da distinção: +1d6 de essência por ponto.', 'Magia Antiaberrante; Resistência à Tormenta'],
    ['Escudo Rubro', 'Em uma resistência ou ao sofrer dano, recebe PI até o número de poderes da distinção: +2 no teste ou redução 5 por ponto. Contra a Tormenta, o dobro.', 'Resistência à Tormenta'],
    ['Magia Antiaberrante', 'Recebe PI iguais ao círculo da magia para ela ignorar 10 de redução de dano e as imunidades de lefeu.', 'Conjuração Insana'],
    ['Resistência à Tormenta', `Lança Resistência a Energia, com um aprimoramento de +2 PM que protege de áreas de Tormenta e templos de Aharadak. ${REPETIDA}`, 'Conjuração Insana'],
  ]],
  ['Caçador de Cabeças', 124, 126, ['Terror de Lamnor', '+2 em Furtividade e na margem de ameaça contra criaturas desprevenidas.'], [
    ['Predador Alfa', 'Uma vez por rodada, ação de movimento e 2 PM: Furtividade contra a Percepção de alguém em alcance curto. Se vencer, surge ao lado do alvo, invisível para ele até o próximo turno.', 'Treinado em Furtividade; Lobo Solitário; Ser duyshidakk'],
    ['Arsenal do Caçador', 'Soma a Sabedoria na CD e no dano de preparados e venenos, arremessa mais longe e os prepara com ação livre.', 'Predador Alfa; Saque Rápido'],
    ['Camuflagem do Caçador', 'Com camuflagem, a chance de falha vale para qualquer efeito contra você, e não só para ataques.', 'Camuflagem; Predador Alfa'],
    ['Exterminar Presa', 'Marca da Presa rende 1 PM temporário por poder da distinção, só contra a presa, e o dano dela é multiplicado no crítico.', 'Espreitar; Predador Alfa'],
    ['Sentidos de Caçada', 'Enxerga em qualquer escuridão, até mágica, e através de fumaça e névoa.', 'Predador Alfa; Sentidos Aguçados'],
  ]],
  ['Caçador de Dragões', 127, 129, ['Escama da Honra', 'Um amuleto que não ocupa espaço: uma vez por rodada, +1d6 no corpo a corpo, de um tipo de sopro dos dragões que já derrotou.'], [
    ['Destemor Inflamado', 'Imune a medo. Quando um inimigo tenta assustar você, +2 em perícias e no dano até o fim da cena, e mais 1 a cada dois outros poderes da distinção.', 'Treinado em Vontade'],
    ['Alçar aos Céus', 'Ação completa e 2 PM: investida saltando em alcance médio, com um dado a mais de dano e outro a cada dois outros poderes da distinção. Contra dragões, o dobro de dados.', 'Treinado em Atletismo; Destemor Inflamado'],
    ['Danificar as Asas', 'Ao atacar, 2 PM: se acertar, derruba e deixa lento (Fortitude reduz). A CD sobe 1 por poder da distinção, ou 2 contra dragões.', 'Destemor Inflamado'],
    ['Entortar Escamas', 'O crítico tira 2 da Defesa e 5 da redução de dano do alvo pela cena. Com cinco poderes da distinção, 5 e 10.', 'Destemor Inflamado; 1 outro poder da distinção'],
    ['Evasão do Caçador', 'Passar em Reflexos evita o dano todo, e falhar o corta pela metade. Uma vez por rodada, passar deixa andar metade do deslocamento.', 'Treinado em Reflexos; Destemor Inflamado'],
  ]],
  ['Campeão de Dojo', 130, 132, ['Foco Marcial', 'Ação de movimento: +1d8 de dano no próximo ataque desarmado da rodada.'], [
    ['Golpe Concentrado', 'Ação de movimento e 2 PM: +1d8 no dano desarmado até o fim da cena.', 'Sab 2; Briga'],
    ['Caminhar do Dragão', '+5 em Atletismo. 1 PM para correr no ar por uma rodada, desde que termine em chão firme.', 'Treinado em Atletismo; Golpe Concentrado'],
    ['Caminho da Mão Armada', 'Três armas corpo a corpo contam como ataque desarmado, com o melhor dos dois danos.', 'Golpe Concentrado', { pede: 'Quais armas?' }],
    ['Controlar a Respiração', 'Ação de movimento e PM até a Sabedoria: cada PM cura 2d6 PV. A cada dois outros poderes da distinção, os dados sobem um passo.', 'Golpe Concentrado'],
    ['Sentidos do Tigre', 'Sem armadura pesada, soma a Sabedoria na Defesa e em Reflexos.', 'Golpe Concentrado'],
  ]],
  ['Capitão do Conclave Pirata', 133, 135, ['Membro do Conclave', '+2 em Acrobacia e Pilotagem. Atira e lança magias em veículos sem penalidade, e pode pedir ajuda a outros capitães.'], [
    ['Içar a Bandeira Preta', 'Uma vez por cena, ação de movimento e 5 PM: aliados em alcance curto ganham 5 PV e 1 PM temporários por poder da distinção, e inimigos ficam abalados (Vontade evita). Com a bandeira já à vista, ação livre e 3 PM.', 'Treinado em Intimidação; Treinado em Pilotagem; Audácia'],
    ['Língua Afiada', 'Vencer alguém em Enganação causa 2d6 de dano psíquico não letal por poder da distinção, uma vez por cena. Audácia em Enganação, Diplomacia e Intimidação custa −1 PM.', 'Içar a Bandeira Preta'],
    ['Lutar Sujo', 'Uma manobra nova: se vencer, o alvo fica cego, enjoado, lento ou surdo por uma rodada.', 'Içar a Bandeira Preta'],
    ['Sentença de Bolso', '+2 em Intimidação e na ameaça com armas de fogo, e +2d6 de dano com elas em desprevenidos.', 'Proficiência com armas de fogo; Içar a Bandeira Preta'],
    ['Vento em Popa', 'Uma vez por rodada, 2 PM por uma ação de movimento a mais, ou 1 PM em veículo aquático. Audácia em Acrobacia, Atletismo e Pilotagem custa −1 PM.', 'Treinado em Pilotagem; Içar a Bandeira Preta; Pernas do Mar'],
  ]],
  ['Carteador', 136, 138, ['Sorte de Principiante', 'Lança Orientação, só em si e só para Jogatina, ou Sorriso da Fortuna (Carisma). Não conta como magia.'], [
    ['Dado Viciado', 'Começa a cena com 1d6 de auxílio, e outro a cada dois outros poderes da distinção. Em um teste de perícia, gasta 1 PM por dado para somá-lo. Dados iguais devolvem PM temporários.', 'Treinado em Jogatina'],
    ['Ás na Manga', '2 PM para usar Jogatina no lugar de outra perícia, uma vez por perícia a cada cena.', 'Dado Viciado'],
    ['Jogo Perigoso', 'Ação completa e um teste de Jogatina: ganha uma magia de 1º círculo até o fim da cena, com o Carisma. Falhar custa PM. A cada dois outros poderes da distinção, um círculo acima.', 'Treinado em Misticismo; Ás na Manga'],
    ['Resultado Destinado', 'Uma vez por cena, 5 PM: usa até o fim dela uma habilidade de até 5º nível de outra classe.', 'Jogo Perigoso; 17º nível'],
    ['Seduzir a Sorte', '1 PM para apostar contra o mestre quem rolou mais nos dados de auxílio: acertar os devolve, errar deixa você frustrado.', 'Dado Viciado'],
  ]],
  ['Cavaleiro do Corvo', 139, 141, ['Não Tenho Nome', 'Aprende a Língua dos Corvos e fica imune a medo. Perde o Código de Honra, se o tinha.'], [
    ['Reconhecimento e Infiltração', '+3 m de deslocamento e nenhuma penalidade de armadura. Ações chamativas atrapalham menos a Furtividade.', 'Treinado em Furtividade; Treinado em Guerra; Proficiência com armaduras pesadas'],
    ['A Qualquer Custo', 'Um dia e T$ 500 preparam uma missão, com um benefício (arma anticriatura, duas perícias treinadas ou Guerra no lugar de outras) e mais um a cada dois outros poderes da distinção.', 'Reconhecimento e Infiltração'],
    ['Atrás das Linhas Inimigas', 'Imune a atordoamento e cansaço, e o descanso nunca é pior que normal.', 'Reconhecimento e Infiltração'],
    ['Das Trevas', 'Contra o alvo do seu Duelo, se estiver desprevenido ou flanqueado, o bônus sobe 2.', 'Duelo; Atrás das Linhas Inimigas'],
    ['Ferramenta de Morte', 'Ação de movimento e PM até a Inteligência: até o próximo turno, você e os aliados somam os PM gastos no ataque, no dano e na ameaça contra um inimigo.', 'A Qualquer Custo; Ter liderado o grupo em duas vitórias, só ajudando'],
    ['Postura de Combate: Tomada Furtiva', 'Mira com ação livre, anda escondido sem penalidade, e +2 no ataque e no dano à distância, com mais 1 a cada dois outros poderes da distinção.', 'Treinado em Pontaria; Reconhecimento e Infiltração'],
    ['Trazemos a Luz', 'Uma vez por combate, ação de movimento e 3 PM: um teste de Guerra dá PV temporários iguais ao resultado e +1 no ataque e no dano a cada 10 pontos. Com 30, ignora imunidade a críticos e a furtivos.', 'Das Trevas'],
  ]],
  ['Cavaleiro Feérico', 142, 144, ['Conexão Feérica', 'Ganha Empatia Selvagem, e 1 PM por poder da distinção.'], [
    ['Arte Élfica', 'Uma vez por rodada, ao acertar com espada longa ou florete, 2 PM para tocar uma música de bardo ou lançar uma magia arcana com ação livre. O círculo vai até o número de poderes da distinção.', 'Habilidade Magias; Treinado em Atuação; Treinado em Luta; Foco em Arma (espada longa ou florete)'],
    ['Arma da Floresta', '1 PM: o dano da sua espada longa ou florete vira mágico e sobe um passo até o fim da cena, ou por um dia dentro de uma floresta.', 'Arte Élfica'],
    ['Armadura da Floresta', 'Uma armadura completa de madeira e folhas, que não atrasa, aceita a Destreza na Defesa e não pede teste para magia arcana. Ganha uma melhoria a cada dois outros poderes da distinção.', 'Arte Élfica'],
    ['Flagelo dos Duyshidakk', 'Soma o número de poderes da distinção no dano contra bandos, enxames e duyshidakk. Ao derrubar alguém no corpo a corpo, 2 PM para andar e atacar outro.', 'Arte Élfica'],
    ['Lâminas Feéricas', 'Espada longa vira arma ágil. Com ela ou florete, soma o maior círculo que lança no dano, e +1 na ameaça a cada dois poderes da distinção.', 'Arte Élfica'],
    ['Montaria Feérica', 'Uma montaria veterana de natureza feérica. Se já tinha uma, ela vira também combatente iniciante.', 'Treinado em Cavalgar; Arte Élfica'],
  ]],
  ['Chapéu-Preto', 145, 147, ['Esse Maldito Chapéu', 'Um objeto amaldiçoado que nunca se separa de você. +2 em Intimidação e na CD de medo, mas −2 em Adestramento, Atuação e Diplomacia.'], [
    ['Coração Duro', '+2 no dano com armas e imune a medo. Quem já era imune ganha +2 em Vontade.', 'Treinado em Luta ou Pontaria; Presença Aterradora'],
    ['Bala nas Costas', 'No primeiro ataque da cena contra cada inimigo, 1 PM por +10 na margem de ameaça.', 'Coração Duro; 2 outros poderes da distinção'],
    ['Congelar o Inferno', 'Ao causar medo, 2 PM para ignorar imunidade a medo e a efeitos mentais.', 'Coração Duro; 2 outros poderes da distinção'],
    ['Dance!', 'Em Intimidação, 2 PM para somar o atributo de ataque da arma que está usando.', 'Coração Duro'],
    ['Olhos de Chumbo', 'Aura de medo de 9 m: quem você quiser sofre −2 no dano e na Defesa, e mais −1 a cada dois outros poderes da distinção.', 'Coração Duro; Ser procurado por um crime'],
    ['Rápido ou Morto', '+2 em Iniciativa e +3 m de deslocamento. A cada dois outros poderes da distinção, mais 1 e 1,5 m.', 'Treinado em Iniciativa; Coração Duro'],
    ['Tiro à Traição', 'O dano das suas armas sobe um passo contra desprevenidos e assustados.', 'Coração Duro; Ter feito três críticos em desprevenidos'],
  ]],
  ['Cobaia dos Médicos Monstros', 148, 149, ['Procedimento Inicial', 'Vira monstro, além do seu tipo. Implantes custam 20% menos e a penalidade de cada um cai de −2 para −1. A lista de implantes está na p. 150.'], [
    ['Enxerto Experimental', 'Um implante de até T$ 18.000, fora do seu limite. No começo da cena, um 1 em 1d4 o faz falhar; cada outro poder da distinção aumenta o dado.', 'Foco em Perícia (Fortitude)', { pede: 'Qual implante?' }],
    ['Corpo Resiliente', 'Implantes não atrapalham a Fortitude, e o limite deles sobe 1, mais 1 a cada dois outros poderes da distinção.', 'Enxerto Experimental'],
    ['Extrapolar o Próprio Corpo', 'Um implante que dá um poder de raça à escolha, mesmo de outra raça, com o aval do mestre.', 'Implante Exclusivo', { pede: 'Qual poder de raça?' }],
    ['Glândula de Infusão', 'Um implante que lança em você uma magia de até 2º círculo, como uma engenhoca, com Constituição e Fortitude.', 'Enxerto Experimental', { pede: 'Qual magia?' }],
    ['Implante Exclusivo', 'Escolha um encanto de arma sem pré-requisito. Ação de movimento e 1 PM para colocá-lo na arma que segura, até o fim da cena.', 'Enxerto Experimental', { p: 150, pede: 'Qual encanto?' }],
  ]],
  ['Dracomante Real', 151, 153, ['Mestre Dracônico', 'Escolha um Dragão-Real como mestre: as suas magias do tipo de dano dele causam +2.'], [
    ['Afinidade Dracônica', '+2 na CD das magias do tipo do mestre, e redução 3 contra esse dano por poder da distinção.', 'Mago; 5º nível'],
    ['Dracomancia', 'Ao lançar uma magia, redução de dano 5 e resistência a magia +5 até o próximo turno.', 'Afinidade Dracônica'],
    ['Majestade Elemental', 'Magias do tipo do mestre ignoram 20 de redução de dano e causam metade em quem é imune.', 'Magias de 3º círculo; Dracomancia'],
    ['Memória Dracônica', 'Memoriza mais uma magia do tipo do mestre por poder da distinção.', 'Dracomancia'],
    ['Verdadeiro Poder', `Lança Metamorfose, e pode lançar magias transformado. Com o Ameaças de Arton, aprende Transformação em Dragão no lugar, sem o componente. ${REPETIDA}`, 'Magias de 4º círculo; 4 outros poderes da distinção'],
  ], 'Qual Dragão-Real?'],
  ['Drogadora', 154, 156, ['Tradição da Cura', 'Pode usar Sabedoria em Ofício (alquimista). Se já usava, +2.'], [
    ['Curandeira Exímia', 'O corpo serve de maleta de medicamentos e de alquimia, com bônus igual ao número de poderes da distinção. Soma a Constituição nos preparados de cura que fabricou.', 'Treinado em Cura; Treinado em Ofício (alquimista); Vitalidade'],
    ['Aspersão Curativa', 'Ação padrão e 3 PV seus: cura 3d6+3 PV de alguém ao lado, ou uma condição. A cada dois outros poderes da distinção, pode pagar mais 3 PV por outra cura.', 'Curandeira Exímia'],
    ['Laboratório Natural', 'Vezes por dia iguais aos poderes da distinção, fabrica um item alquímico ou poção na hora, só com a matéria-prima.', 'Remédios da Floresta'],
    ['Perfume Intoxicante', '+2 em Adestramento e Diplomacia. Quem ataca você no corpo a corpo fica marcado: você e os aliados ignoram a camuflagem dele e ganham +2 para atacá-lo. Os bônus sobem 1 a cada dois outros poderes da distinção.', 'Curandeira Exímia'],
    ['Remédios da Floresta', 'Aprende receitas (magias de 1º círculo) em número igual à Sabedoria, mais uma por poder da distinção, de até 2º. Ação padrão e PV iguais ao custo da magia fazem a poção, que dura a cena.', 'Curandeira Exímia', { pede: 'Quais receitas?' }],
  ]],
  ['Engenhoqueiro Goblin', 157, 158, ['Engenhocaria Goblinoide', 'Fabrica engenhocas em um dia e por metade do preço. Mas não pode escolher 0, 10 ou 20 para ativá-las, e falhar por 5 as explode (2d6 por círculo, em 3 m).'], [
    ['Aprimorar Bugiganga', 'Uma hora e T$ 100 instalam uma gambiarra (lista na p. 159) em uma engenhoca, até uma por poder da distinção. Cada uma aumenta a chance de falha.', 'Engenhoqueiro; Vitalidade', { p: 159 }],
    ['Abandonar Geringonça', 'Quando a engenhoca vai explodir, 1 PM para jogá-la em alcance curto antes.', 'Aprimorar Bugiganga; Ter se machucado com uma engenhoca que falhou', { p: 159 }],
    ['Autodestruição', 'Ação completa e PM até o número de poderes da distinção: arremessa uma engenhoca para explodir em alcance curto, com +2d6 por PM.', 'Abandonar Geringonça', { p: 159 }],
    ['Enjambração', 'Ação completa: improvisa de graça uma engenhoca de um círculo abaixo do seu máximo. Ela gasta PM para ativar, falha mais e dura a cena.', 'Aprimorar Bugiganga; 1 outro poder da distinção', { p: 159 }],
    ['Manutenção Precária', 'Entre aventuras, fabrica 1d3 engenhocas, mais uma por poder da distinção, fora do limite. Duram até o fim da aventura seguinte.', 'Aprimorar Bugiganga', { p: 159 }],
  ]],
  ['Escapista Magnífico', 160, 162, ['Vantagem Secreta', 'Escolha uma fonte de penalidades, como uma habilidade de raça, um poder da Tormenta ou uma complicação: você não as sofre mais.'], [
    ['Não Há Ninguém Aqui', '2 PM para se esconder mesmo sem camuflagem nem cobertura. Com Camuflagem, a penalidade por ação chamativa cai à metade.', 'Aparência Inofensiva; Escapista'],
    ['Aparência Insignificante', 'Soma o número de poderes da distinção na CD de Aparência Inofensiva, que passa a valer uma vez por cena contra cada inimigo.', 'Não Há Ninguém Aqui'],
    ['Fujão', 'Atingido por ataque ou efeito com resistência: 2 PM para usar um teste de Acrobacia no lugar da Defesa ou do teste.', 'Treinado em Acrobacia; Não Há Ninguém Aqui'],
    ['Mão Leve', 'Ao desarmar, 2 PM para usar Ladinagem no lugar de Luta e, com a mão livre, ficar com o item.', 'Não Há Ninguém Aqui'],
    ['Peguei um Bobo', 'Ação padrão e 2 PM: o efeito de Comando em qualquer criatura, sem ser magia nem efeito mental. A CD sobe 1 a cada dois outros poderes da distinção.', 'Aparência Insignificante'],
  ], 'Qual penalidade?'],
  ['Gigante Furioso', 163, 165, ['Desprezar os Pequenos', 'Contra atacantes menores, redução de dano 2 por categoria de tamanho de diferença.'], [
    ['Fúria dos Gigantes', 'Ao entrar em fúria, 2 PM para crescer uma categoria, com +2 em Força, até ela acabar. A cada dois outros poderes da distinção, pode pagar mais 2 PM por outra categoria.', 'Con 3; Treinado em Fortitude; Fúria'],
    ['Arremesso de Rochas', 'Em fúria, ação de movimento e 1 PM para arrancar uma rocha: 1d12 de impacto em alcance médio, numa área de 4,5 m. Mais 1d12 por categoria acima de Médio.', 'Fúria dos Gigantes'],
    ['Golpes Pesados', 'Em fúria, 1 PM: o ataque que acerta também empurra. Bater em algo sólido causa 1d12 a cada 3 m.', 'Fúria dos Gigantes'],
    ['Terremoto da Fúria', 'Em fúria, ação de movimento e 3 PM: 1d12 mais a Força em 9 m, e derruba (Fortitude reduz). Mais 1d12 por categoria acima de Médio.', 'Fúria dos Gigantes'],
    ['Salto Tectônico', 'Terremoto da Fúria pode começar com um salto em alcance médio. Atletismo aumenta o raio e dá +2d12.', 'Treinado em Atletismo; Terremoto da Fúria'],
  ]],
  ['Ginete de Namalkah', 166, 168, ['Amalkhan', 'O seu irmão cavalo dá também +1 na Defesa e em Reflexos.'], [
    ['Irmão Campestre', 'Montado no irmão cavalo, 1 PM por +2 em um teste de perícia. Cada nível dele acima de iniciante deixa pagar +1 PM por mais 2.', 'Ginete; Ter um irmão cavalo'],
    ['Cavaleiro Rústico', 'Sem armadura pesada, soma a Sabedoria na Defesa. O irmão cavalo conta também como guardião iniciante.', 'Sab 1; Irmão Campestre'],
    ['Caminho das Coxilhas', 'O irmão cavalo sobe um nível de parceiro. Montado nele, Cavalgar serve no lugar de perícias de Destreza.', 'Cavaleiro Rústico'],
    ['Coice', 'Montado no irmão cavalo, uma vez por rodada, 1 PM por um ataque extra de cascos (1d8, impacto), que sobe um passo por nível dele acima de iniciante.', 'Treinado em Luta ou Pontaria; Irmão Campestre'],
    ['Irmãos Inseparáveis', 'O irmão cavalo sobe outro nível, e vocês falam por telepatia em alcance longo.', 'Caminho das Coxilhas'],
  ]],
  ['Guerreiro Mágico', 169, 170, ['Arma Arcana', 'Com uma arma corpo a corpo na mão, faz com ela os gestos das magias, que causam +2 de dano.'], [
    ['Estilo de Combate Arcano', 'Escolha: lançar magias arcanas de armadura sem teste, com +1 nas resistências, ou +1 na Defesa e no dano com armas. O bônus sobe 1 por outro poder da distinção.', 'Habilidade Magias; Treinado em Luta', { p: 171, pede: 'Encouraçado Místico ou Dançarino Marcial?' }],
    ['Aparar Magia', 'Uma vez por rodada, ao falhar numa resistência contra magia, 2 PM para usar um teste de ataque no lugar. Passar por 10 devolve o efeito a quem o lançou.', 'Fogo e Aço', { p: 171 }],
    ['Ataque Arcano', 'Uma vez por rodada, 2 PM: se o ataque corpo a corpo acertar, lança no alvo uma magia com ação livre.', 'Fogo e Aço', { p: 171 }],
    ['Fogo e Aço', 'Ao lançar uma magia, soma o círculo dela no ataque e no dano com armas até o fim do próximo turno.', 'Estilo de Combate Arcano', { p: 171 }],
    ['Preparação Veloz', 'Na primeira rodada do combate, lança com ação livre uma magia de alcance pessoal.', 'Fogo e Aço', { p: 171 }],
  ]],
  ['Infiltrador de Wynlla', 172, 174, ['Ladinagem Mágica', 'Ação de movimento para mover até 9 m um objeto em alcance curto. 1 PM para usar Ladinagem à distância.'], [
    ['Trapaça Arcana', 'Duas magias arcanas de 1º círculo (Inteligência), sem teste em armadura leve, e mais uma por outro poder da distinção. Com três poderes, também de 2º círculo.', 'Treinado em Enganação; Treinado em Ladinagem; Treinado em Misticismo; Lançar uma magia arcana', { pede: 'Quais magias?' }],
    ['Conjuração Furtiva', 'Desprevenidos sofrem −5 nas resistências contra as suas habilidades mágicas.', 'Treinado em Furtividade; Magia Traiçoeira'],
    ['Criar Armadilha Mágica', `Aprende Conjurar Armadilha. ${REPETIDA}`, 'Trapaça Arcana'],
    ['Disfarce Mental', 'Usa Inteligência em Enganação. Com Disfarce Ilusório, também em outra perícia, e +5 contra adivinhação.', 'Trapaça Arcana; Disfarce Ilusório'],
    ['Enganar Item Mágico', 'Usa aprimoramentos de magias de itens sem conhecê-las, e ativa itens sem cumprir raça, classe nem devoção.', 'Trapaça Arcana'],
    ['Magia Traiçoeira', 'Aprimoramento, +2 PM: a magia de dano leva o seu Ataque Furtivo em um alvo desprevenido.', 'Ataque Furtivo; 5º nível; Disfarce Mental'],
  ]],
  ['Mago da Ordem do Vazio', 175, 176, ['Componente Especial', 'As suas magias arcanas gastam um material próprio, sem valor, e sem ele não saem. Em troca, +2 na CD delas.'], [
    ['Magia Experimental', 'Ao lançar uma magia, Misticismo (CD 15 mais o custo): se passar, ganha um poder de aprimoramento que não tem, usa de graça um que tem ou paga −1 PM. Falhar perde a magia, e um 1 natural explode.', 'Habilidade Magias; Treinado em Misticismo; Um poder de aprimoramento', { p: 177 }],
    ['Conhecimento Obscuro', '2 PM para usar Misticismo no lugar de outra perícia. Repetir na mesma cena cansa.', 'Magia Experimental', { p: 177 }],
    ['Exercitar os Músculos Arcanos', 'A próxima magia da cena custa −1 PM. Repetir na mesma cena cansa.', 'Magia Experimental', { p: 177 }],
    ['Ingrediente Secreto', 'Em magia de dano com resistência, gasta PM até o número de poderes da distinção: +2d6 de essência por PM em quem falhar.', 'Magia Experimental', { p: 177 }],
    ['Inovação Particular', 'Quem tenta anular uma magia sua precisa passar em Vontade, com a CD da magia mais 2 por poder da distinção.', 'Magia Experimental', { p: 177 }],
  ], 'Qual componente?'],
  ['Mago de Batalha de Wynlla', 178, 180, ['Armamento Esotérico', 'Lançar magia com um item esotérico dá +1 na CD.'], [
    ['Conjurador Encouraçado', 'Proficiente em armaduras pesadas, lança magias arcanas de armadura sem teste. Com as pesadas, +1 na Defesa por outro poder da distinção.', 'Habilidade Magias; Magias de 2º círculo; Treinado em Misticismo; Arcano de Batalha'],
    ['Arsenal Arcano', 'Proficiente com armas marciais, que servem de item esotérico, passam bônus para Arcano de Batalha e usam no dano o seu atributo de magia.', 'Treinado em Luta ou Pontaria; Conjurador Encouraçado'],
    ['Conjuração Magibélica', 'Uma técnica de conjuração (lista na p. 179), e outra por poder da distinção, fora Conjurador Encouraçado.', 'Conjurador Encouraçado', { pede: 'Quais técnicas?' }],
    ['Guarda Mágica', 'Ao lançar magia arcana, PV temporários iguais aos PM gastos, até o próximo turno.', 'Treinado em Fortitude; Conjurador Encouraçado'],
    ['Infantaria Arcana', 'Com um item esotérico na mão, soma o número de poderes da distinção em Arcano de Batalha. Quem tira 1 na resistência sofre 50% a mais.', 'Treinado em Guerra; Conjurador Encouraçado; Ter vencido dez combates usando um item esotérico'],
  ]],
  ['Médico de Salistick', 181, 183, ['Ciências Médicas', 'Pode usar Inteligência em Cura. Se já usava, +2.'], [
    ['Medicina Avançada', 'Os dados do poder Medicina viram d10. A cada dois outros poderes da distinção, uma vez a mais por criatura no dia.', 'Foco em Perícia (Cura); Medicina'],
    ['Acompanhamento Médico', 'Primeiros socorros e remédios gastam uma ação menor. Ação completa e 5 PM: Cura (CD 30) traz de volta com 1 PV quem morreu há até uma rodada.', 'Medicina Avançada'],
    ['Medicina Preventiva', 'Uma hora cuidando de pessoas até o seu nível: cada uma ganha, por poder da distinção, 5 PV temporários e +1 nas resistências por um dia.', 'Medicina Avançada'],
    ['Remédios', 'Preparados que dão PV ou PM rendem +1 por dado, e podem ser feitos em 10 minutos para durar a cena.', 'Treinado em Ofício (alquimista); Medicina Avançada'],
    ['Saúde Perfeita', '+1 em Constituição, imune a veneno, e +2 PM por poder da distinção.', 'Treinado em Fortitude; Acompanhamento Médico'],
  ]],
  ['Mestre Bêbado', 184, 186, ['Felicidade Engarrafada', 'Uma garrafa com 5 goles por dia, mais 2 por poder da distinção. Ação de movimento por gole: 1 PM temporário.'], [
    ['Lógica Alcoólica', 'A cada rodada, 1d6 sorteia um bônus de +2: ataque, dano, deslocamento (3 m), Defesa, ameaça desarmada ou resistências. Sobe 1 a cada dois outros poderes da distinção.', 'Treinado em Fortitude; Treinado em Luta; Briga ou Estilo Desarmado'],
    ['Bafo de Troll', 'Ação padrão e um gole: alguém ao lado fica enjoado por 1d4+1 rodadas (Fortitude reduz).', 'Lógica Alcoólica'],
    ['Bafo de Dragão', 'Uma vez por rodada, ação de movimento e goles até o número de poderes da distinção: cone de 9 m com 2d6 de fogo por gole, e chamas (Reflexos reduz).', 'Con 3; Bafo de Troll'],
    ['Bebida Revigorante', 'Ação de movimento e um gole: cura 4d6 PV ou uma condição. Outros goles somam 2d6 ou mais uma condição.', 'Lógica Alcoólica'],
    ['Luta Ridícula', 'Fintar com sucesso faz o alvo subestimar você: por uma rodada, só pode agredi-lo, com um ataque. Um gole soma o número de poderes da distinção na finta.', 'Treinado em Enganação; Lógica Alcoólica'],
  ]],
  ['Mestre Cozinheiro', 187, 188, ['Panela de Estimação', 'Uma arma ou escudo que serve de instrumento de cozinheiro, com +2 em Ofício (cozinheiro).'], [
    ['Tudo que Há de Bom', 'Coleta ingredientes monstruosos (lista na p. 189) e põe um em cada prato especial, mais um a cada dois outros poderes da distinção.', 'Foco em Perícia (cozinheiro)'],
    ['À Moda da Casa', 'Um prato especial junta os efeitos de dois. Ingrediente monstruoso serve no lugar de qualquer outro.', 'Tudo que Há de Bom'],
    ['Banquete de Aventureiros', 'Uma vez entre aventuras, gasta ingredientes monstruosos para dar ao grupo dados de auxílio (d6) para a aventura seguinte, em número igual aos poderes da distinção.', '3 outros poderes da distinção', { p: 189 }],
    ['Guardar num Potinho', 'Mais um ingrediente monstruoso faz do resto um lanche, que se come com ação padrão e dura um dia por poder da distinção.', 'À Moda da Casa', { p: 189 }],
    ['Mise en Place', 'Usa Ofício (cozinheiro) para identificar criaturas e extrair itens delas, com um a mais a cada 10 pontos acima da CD.', 'Tudo que Há de Bom', { p: 189 }],
  ]],
  ['Mestre dos Desejos', 190, 192, ['Desejo de Servir', '+2 na CD das magias lançadas com Desejos.'], [
    ['O Primeiro Desejo', 'Desejos passa a dar −2 PM.', 'Treinado em Intuição; Treinado em Misticismo'],
    ['O Segundo Desejo', 'Uma vez por rodada, um aliado pede uma magia arcana de 1º círculo que você não conhece, e você pode lançá-la até o fim do próximo turno.', 'O Primeiro Desejo'],
    ['O Último Desejo', 'Uma vez por aventura, lança Desejo sem pagar os PM, a pedido de um aliado.', 'O Segundo Desejo; Ter realizado três desejos grandiosos'],
    ['Gênio da Lâmpada', 'Uma lâmpada mágica que lança Refúgio de graça. Com 0 PV, 3 PM o põem a salvo dentro dela, inconsciente.', 'O Primeiro Desejo; Refúgio'],
    ['Sempre Disponível', `Lança Salto Dimensional. Se um aliado esfregar a lâmpada, vai de graça até ela. ${REPETIDA}`, 'Gênio da Lâmpada'],
  ]],
  ['Mestre Mahou-Jutsu', 193, 195, ['Palma Mística', 'Com uma mão livre, +2 nos ataques que fazem parte de magias, e na CD das arcanas contra quem está ao alcance do corpo a corpo.'], [
    ['Mahou-Jutsu', 'Uma vez por rodada, ao fazer dois ou mais ataques desarmados, 2 PM para lançar uma magia arcana com ação livre. O círculo vai até o número de poderes da distinção.', 'Magias; Treinado em Misticismo; Briga ou Estilo Desarmado'],
    ['Defesa da Magia', 'Ao lançar magia arcana, 5 PV temporários por círculo, até o próximo turno.', 'Mahou-Jutsu'],
    ['Determinação da Dor', 'Soma a Constituição em Vontade para se concentrar. Ao sofrer dano, soma-a também no limite de PM das magias arcanas até o próximo turno.', 'Con 1; Mahou-Jutsu'],
    ['Punho Arcano', 'Uma vez por rodada, ao lançar magia de toque, 2 PM por um ataque desarmado no alvo. Se acertar, +1 na CD, e mais 1 a cada dois outros poderes da distinção.', 'Mahou-Jutsu'],
    ['Esplendor Vitorioso Inigualável', 'Em magia de dano, gasta 10 PV para somar a Constituição na CD e o dano desarmado no dela.', 'Magias de 2º círculo; Punho Arcano'],
  ]],
  ['Mosqueteiro de Rishantor', 196, 198, ['Equipamento Real', 'Tabardo, chapéu e florete ou rapieira: com eles, +1 em Diplomacia, no ataque, no dano e na Defesa. Segue um código de conduta e não pode ser devoto de deus de energia negativa.'], [
    ['Mestre Esgrimista', '+1 no multiplicador de crítico com florete e rapieira. 1 PM para rolar dois dados no ataque e ficar com o melhor.', 'Proficiência com armas marciais; Estilo de Uma Arma'],
    ['Heroísmo Galante', 'Uma vez por rodada, sem armadura pesada, 1 PM para virar o alvo do ataque contra um aliado ao lado. Com todos os poderes da distinção, 3 PM em alcance curto.', 'Treinado em Reflexos; Mestre Esgrimista'],
    ['Um por Todos', '+2 no bônus que dá ao ajudar. Uma vez por rodada, o seu acerto com florete ou rapieira ajuda o ataque de um aliado.', 'Mestre Esgrimista'],
    ['Todos por Um', 'Duelo pode custar +1 PM por aliado em alcance curto, até o Carisma, para valer também para eles.', 'Duelo; Um por Todos'],
    ['Valentia', 'Lança Heroísmo só em si, sem contar como magia.', 'Mestre Esgrimista; 2 outros poderes da distinção'],
  ]],
  ['Mutagenista', 199, 201, ['Preparação Corporal', '+2 em Fortitude e em Ofício (alquimista).'], [
    ['Fabricar Mutagênicos', 'Fabrica e usa tonificantes (+1 em um atributo por um dia). A cada dois outros poderes da distinção, também energizantes e depois despersonalizantes. As regras estão na p. 201.', 'Treinado em Fortitude; Treinado em Ofício (alquimista)'],
    ['Ingestão Rápida', 'Uma vez por rodada, toma poção ou preparado com ação livre.', 'Fabricar Mutagênicos'],
    ['Mutagenia Adicional', 'Um mutagênico ativo a mais.', 'Fabricar Mutagênicos'],
    ['Organismo Reagente', 'Preparados alquímicos dão +1 no bônus de perícia, ou +1 por dado em PV e PM. Sobe 1 a cada dois outros poderes da distinção.', 'Mutagenia Adicional'],
    ['Potencializar Mutagênicos', 'Os mutagênicos já funcionam no efeito maior, sem precisar exauri-los.', 'Organismo Reagente'],
  ]],
  ['Pistoleiro de Smokestone', 202, 204, ['Honra do Pistoleiro', '+2 no dano com armas de fogo leves e de uma mão. Segue o Código do Pistoleiro: sem armadura pesada, escudo, outras armas, magias, deuses nem títulos, e palavra dada se cumpre.'], [
    ['Rápido no Gatilho', '+2 em Iniciativa por poder da distinção. Se for o primeiro, os inimigos ficam desprevenidos na rodada. +1 no multiplicador de crítico contra desprevenidos.', 'Proficiência com armas de fogo; Saque Rápido'],
    ['Buscar Cobertura', 'Uma vez por rodada, 1 PM para correr até uma cobertura ao alcance do deslocamento.', 'Rápido no Gatilho'],
    ['Morrer Não é Muita Vida', 'Andar 6 m dá +2 na Defesa e em Reflexos. Uma vez por cena, ignora o dano que o deixaria com 0 PV.', 'Buscar Cobertura'],
    ['Balada do Pistoleiro', 'Ação completa e PM até a munição: um ataque contra um inimigo por PM, com um dado a mais de dano.', 'Morrer Não é Muita Vida'],
    ['Fornecedor de Smokestone', 'Em vila ou maior, 2 PM e um teste de Carisma: 20% de desconto em armas de fogo e munição.', 'Rápido no Gatilho'],
    ['Viajante das Planícies', 'Um cavalo de guerra veterano. Se já tinha montaria de outra habilidade, ela vira também vigilante iniciante. Nela, atira sem penalidade.', 'Treinado em Cavalgar; Rápido no Gatilho'],
  ]],
  ['Professor de Magia', 205, 207, ['Pena e Pergaminho', 'Aprende uma magia de adivinhação, arcana ou divina, de um círculo que já lança.'], [
    ['Pedagogia Mágica', 'Uma hora e 1 PM ensinam uma magia sua de 1º círculo a alunos até a sua Inteligência: cada um a lança uma vez até o dia seguinte, e outra a cada dois outros poderes da distinção.', 'Magias de 2º círculo; Foco em Perícia (Misticismo)'],
    ['Introdução à Magia', '+2 em Misticismo e Vontade para você e aliados em alcance curto. Quando você lança uma magia, as deles custam −1 PM por uma rodada.', 'Pedagogia Mágica'],
    ['Demonstrações Práticas', 'Quando um inimigo falha contra uma magia sua, um teste de Misticismo ajuda os aliados: bônus em Misticismo e na CD das magias até a próxima rodada.', 'Pedagogia Mágica'],
    ['Orgulho do Mestre', 'Ganha 1 PM temporário quando um inimigo falha contra a magia de um aliado em alcance curto. No máximo, o dobro dos poderes da distinção por cena.', 'Demonstrações Práticas'],
    ['Notório Saber Arcano', 'Um assistente adepto ou magivocador veterano. Poderes de aprimoramento custam −1 PM em magias arcanas.', 'Orgulho do Mestre; Dois poderes de aprimoramento'],
  ], 'Qual magia?'],
  ['Senador', 208, 209, ['Retórica Impecável', '+2 em Nobreza, que pode usar Carisma.'], [
    ['Cofres Fundos', 'Uma vez por aventura, um teste de Carisma com +4 por poder da distinção rende esse número em tibares de ouro. Com três poderes, empresta também um item mágico menor; com cinco, um médio.', 'Treinado em Diplomacia; Treinado em Nobreza', { p: 210 }],
    ['Um Minotauro de Bem', '+1 em perícias de Carisma e na CD de Vontade das suas habilidades, e mais 1 por outro poder da distinção.', 'Cofres Fundos', { p: 210 }],
    ['Apoio Popular', 'Usa Autoridade Feudal ou, se já tem, chama dois parceiros. Eles sobem um nível a cada dois outros poderes da distinção.', 'Um Minotauro de Bem', { p: 210 }],
    ['Deliberação Desnorteante', '1 PM: quem falhar em Vontade contra a sua habilidade fica pasmo por uma rodada, uma vez por cena.', 'Cofres Fundos', { p: 210 }],
    ['Inocência Convicta', 'Falhou numa resistência: 2 PM para repetir com Nobreza, com +1 por poder da distinção.', 'Um Minotauro de Bem', { p: 210 }],
  ]],
  ['Vigarista', 211, 213, ['Tirar Leite de Pedra', 'Faz sustento com Enganação em um dia, com +2 em cidades, +5 em vilas e +10 em aldeias. Falhou, só depois de um mês no mesmo lugar.'], [
    ['Aquele Papinho', '+1 em Diplomacia, Enganação, Intuição e na CD das suas habilidades de Carisma, menos magias. Sobe 1 por outro poder da distinção.', 'Treinado em Enganação; Aparência Inofensiva'],
    ['Calma Lá', 'Muda atitudes com pressa sem a penalidade de −10, e pode tentar antes da primeira rodada do combate. Quem ficaria indiferente fica pasmo por uma rodada.', 'Aquele Papinho'],
    ['Efeito Placebo', 'Uma magia de 1º círculo por poder da distinção. Ação completa e 3 PM fazem dela uma poção, pela metade do custo, que dura a cena.', 'Aquele Papinho', { pede: 'Quais magias?' }],
    ['Na Cara Não!', 'Usar Rolamento Defensivo dá mais um uso de Aparência Inofensiva na cena.', 'Aquele Papinho; Rolamento Defensivo'],
    ['Relíquias Sagradas', 'Faz de um item comum a cópia de um acessório mágico menor, por 1/100 do preço. Ação de movimento e 2 PM: funciona até o fim da cena. No máximo, uma por poder da distinção.', 'Calma Lá; Efeito Placebo'],
  ]],
]

// Deuses de Arton ---------------------------------------------------------------------------------------------------

const DEUSES: Dados[] = [
  ['Bufão de Hyninn', 70, 71, ['Chapéu do Bobo', 'Um gorro que dispensa instrumento nas músicas de bardo. +2 em Atuação e Enganação, mas −2 em Diplomacia e Intimidação.'], [
    ['Cabriolas de Bobo', 'Duas cabriolas (lista na p. 72), mais uma por outro poder da distinção. Funcionam como músicas de bardo.', 'Devoto de Hyninn; Treinado em Acrobacia; Treinado em Atuação', { pede: 'Quais cabriolas?' }],
    ['Arremedar', 'Uma vez por rodada, imita alguém em alcance curto: um teste de Atuação atrapalha o teste de perícia dele em vez de ajudar.', 'Cabriolas de Bobo', { p: 72 }],
    ['Piada Mortal', 'Ação completa e 6 PM: Atuação contra a Vontade de alguém em alcance curto. Se vencer, ele gasta a próxima ação padrão atacando a si mesmo.', 'Cabriolas de Bobo; Canção Assustadora', { p: 72 }],
    ['Quem Ri por Último…', 'Sendo o último na iniciativa, +1 em perícias e na CD contra quem já agiu. Sobe 1 a cada dois outros poderes da distinção.', 'Cabriolas de Bobo', { p: 72 }],
    ['Rir de Tudo', 'Uma vez por cena, 3 PM para resistir com Atuação. Se passar, o dano vira PV temporários e a penalidade vira bônus.', 'Arremedar', { p: 72 }],
  ]],
  ['Cavaleiro da Luz', 73, 75, ['Etiqueta da Ordem da Luz', 'Segue o Código de Honra e as obrigações de Khalmyr. Soma o Carisma em Guerra e Nobreza, e tem hospedagem nos lugares da Ordem.'], [
    ['Ataque Subjugante', '2 PM no ataque corpo a corpo: soma o Carisma no ataque e +1d8 no dano. Causando dano, o alvo fica vulnerável.', 'Treinado em Luta; Car 1'],
    ['Alazão Impressionante', 'Um cavalo de guerra veterano. Se já tinha montaria de outra habilidade, ela vira também ajudante iniciante.', 'Treinado em Cavalgar; Ataque Subjugante'],
    ['Alcunha', 'Em perícias de Carisma, gasta PM até o número de poderes da distinção: +2 por PM.', 'Ataque Subjugante'],
    ['Armadura da Integridade', 'Na primeira rodada, ação de movimento e 3 PM: um teste de Diplomacia tira 1 do dano dos inimigos em alcance médio a cada 10 pontos, até o fim da cena.', 'Treinado em Diplomacia; Alcunha'],
    ['Chamado às Armas', 'Uma vez por rodada, ação de movimento e 3 PM: você e aliados em alcance curto que agredirem fazem um ataque a mais.', 'Comandar; 4 outros poderes da distinção'],
  ]],
  ['Cavaleiro de Khalmyr', 76, 78, ['Seguir a Norma', '+2 em Fortitude e Vontade. Segue o Código da Norma (p. 78).'], [
    ['Vitória da Ordem', '2 PM no ataque corpo a corpo: soma a Sabedoria no ataque e +1d8 no dano.', 'Devoto de Khalmyr; Treinado em Luta'],
    ['Campeão Abnegado', 'Dobra os bônus de Ao Sabor do Destino, e pode usar itens litúrgicos feitos por devotos de Khalmyr.', 'Ao Sabor do Destino; Vitória da Ordem'],
    ['Corcel Santificado', 'Um cavalo de guerra veterano. Se já tinha montaria de outra habilidade, ela vira também guardião iniciante.', 'Treinado em Cavalgar; Vitória da Ordem'],
    ['Graça de Khalmyr', 'Em uma resistência ou ao sofrer um ataque, gasta PM até a Sabedoria: +2 no teste ou na Defesa por PM.', 'Sab 2; Vitória da Ordem'],
    ['Manto da Justiça', '3 PM por uma aura de 9 m, sustentada: você fica imune a medo e efeitos mentais, os aliados têm redução de dano igual à Sabedoria e os inimigos ficam enjoados (Vontade evita).', 'Vitória da Ordem; 2 outros poderes da distinção'],
  ]],
  ['Colecionador Monstruoso', 79, 80, ['Através da Selvageria', 'Em Forma Selvagem, vira monstro e ganha +1 no multiplicador de crítico das armas naturais.'], [
    ['Forma Monstruosa', 'Na Forma Selvagem, gasta PM a mais, até o número de poderes da distinção, por habilidades de monstros que já devorou (lista na p. 81).', 'Forma Selvagem; Devoto de Megalokk'],
    ['Monstro Supremo', 'Em Forma Selvagem Superior, vira kaiju: imune a metabolismo, mentais, medo, metamorfose, paralisia e veneno, e ignora 20 de redução de dano.', 'Forma Selvagem Superior; Ter usado Predação Monstruosa em um kaiju'],
    ['Predação Monstruosa', 'Ação completa para devorar um monstro abatido: até o fim da aventura, +10 PV e +1 no ataque e no dano com armas naturais. Acumula uma vez a cada dois outros poderes da distinção.', 'Forma Monstruosa', { p: 81 }],
    ['Vigor Monstruoso', 'Cada PM gasto na Forma Selvagem dá 3 PV temporários.', 'Forma Monstruosa', { p: 81 }],
    ['Selvageria Incontrolável', 'Em Forma Selvagem, não cai inconsciente com 0 PV ou menos.', 'Vigor Monstruoso', { p: 81 }],
  ]],
  ['Dançarina de Marah', 82, 84, ['Graça de Marah', 'Soma a Sabedoria em Atuação, que pode entrar no lugar de Diplomacia.'], [
    ['Transe Dançante', '3 PM por uma aura de 9 m, enquanto andar 6 m por turno: você e os aliados ganham uma ação de movimento e +2 na Defesa e nas resistências. Sobe 1 a cada dois outros poderes da distinção.', 'Foco em Perícia (Atuação); 2 poderes concedidos de Marah'],
    ['Contrapasso do Espírito', 'No transe, 5 PV temporários mais o Carisma por turno para todos na aura.', 'Transe Dançante'],
    ['Êxtase da Dançarina', 'Soma o bônus do transe na CD de Vontade das suas habilidades, dentro da aura.', 'Transe Dançante'],
    ['Dança Hipnótica', 'No transe, a cada turno, a atitude dos inimigos na aura melhora um passo e eles ficam fascinados (Vontade evita).', 'Êxtase da Dançarina; 3 poderes concedidos de Marah'],
    ['No Ritmo da Magia', 'No transe, pode lançar Salto Dimensional. Quem já a conhece paga −1 PM.', 'Transe Dançante'],
  ]],
  ['Detetive de Tanna-Toh', 85, 86, ['Nada Além de Fatos', '+5 em Intuição e Investigação.'], [
    ['Traçar Perfil', 'Identifica criaturas inteligentes com Investigação. 2 PM: até o fim da cena, +1 em perícias e na CD contra ela por poder da distinção.', 'Devoto de Tanna-Toh; Investigador; Mente Analítica'],
    ['Classificar como Suspeito', 'O perfil dura a aventura, e você rola dois dados em Investigação e Intuição contra o suspeito. No máximo, um por poder da distinção.', 'Traçar Perfil'],
    ['Elementar', 'Dez minutos numa cena de crime de até dois dias por poder da distinção: traça o perfil do responsável, sem descobrir quem é.', 'Traçar Perfil', { p: 87 }],
    ['Informantes', 'Um informante (lista na p. 87), mais um por outro poder da distinção.', 'Traçar Perfil', { p: 87, pede: 'Quais informantes?' }],
    ['Sequência Dedutiva', 'Cada Investigação que passa ou dedução certa dá +1 em perícias mentais ligadas à aventura, até o número de poderes da distinção. Falhar tira 1.', 'Traçar Perfil', { p: 87 }],
  ]],
  ['Exegeta do Akzath', 88, 90, ['Compreender o Akzath', 'Escolha uma perícia no começo da cena: 1 PM para usar Religião no lugar dela.'], [
    ['Círculo Externo', 'Um conceito da roda externa (Vida, Mudança, Ignorância, Fim, Morte, Conhecimento, Continuidade ou Início, p. 90) e o efeito dele. Até três vezes, em conceitos vizinhos. Uma vez por dia, pode trocá-los.', 'Treinado em Religião; Devoto de Thwor', { varias: true, pede: 'Qual conceito? (mais de um, separe por vírgula)' }],
    ['Círculo Interno', 'Um conceito da roda interna (Nós, Dentro, Estagnação, Trevas, Fora, Eles, Movimento ou Luz, p. 91). Até duas vezes, e cada um pede um conceito certo da roda externa.', 'Círculo Externo', { p: 91, varias: true, pede: 'Qual conceito? (mais de um, separe por vírgula)' }],
  ]],
  ['Forjador Litúrgico', 92, 94, ['Ferreiro Sagrado', '+2 em Ofício (armeiro) e no dano com armas que fabricou.'], [
    ['Virtude do Forjador', 'Fabrica armas superiores com uma melhoria, e outra por poder da distinção, até quatro. Quem já sabia leva metade do tempo.', 'Treinado em Luta; Treinado em Ofício (armeiro); 1 poder concedido de Arsenal'],
    ['Armamento Sagrado', 'Abençoar Arma custa −1 PM e vale para qualquer arma que você fabricou.', 'Abençoar Arma; Virtude do Forjador'],
    ['Forja Devocional', 'Passa encantos de uma arma mágica para outra que você fez, com Ofício (armeiro) e metade do tempo de fabricação.', 'Virtude do Forjador'],
    ['Armamento Trabalhado', 'Conjurar Arma aceita PM a mais, até o dobro dos poderes da distinção: uma melhoria a cada 2 PM. Com 10 PM, também um encanto.', 'Conjurar Arma; Forja Devocional'],
    ['Desprezo pelo Ordinário', 'Ao sofrer dano não mágico, 2 PM para cortá-lo pela metade.', 'Forja Devocional'],
  ]],
  ['Guardião da Realidade', 95, 97, ['Escudo da Realidade', '+5 nas resistências. Contra a Tormenta, mais 1 por poder da distinção.'], [
    ['Destruir Anticriação', '2 PM no ataque corpo a corpo: soma o Carisma no ataque e +1d8 no dano, e pode fazer crítico em criaturas da Tormenta. Quem tem Golpe Divino ganha nele dois dados a mais.', 'Treinado em Luta; Vontade de Ferro'],
    ['Detectar Anticriação', 'Soma o Carisma em Intuição e Percepção, e percebe sempre o que é da Tormenta, como em Detectar Ameaças.', 'Treinado em Percepção; Destruir Anticriação'],
    ['Herói dos Reinos', 'Na primeira rodada do combate, PM temporários iguais ao Carisma. Uma vez por rodada, habilidade usada contra a Tormenta custa −1 PM.', 'Detectar Anticriação'],
    ['Herói de Arton', 'Uma vez por rodada, 2 PM para um crítico sofrido virar acerto normal, refazer uma resistência ou cortar pela metade dano da Tormenta.', 'Herói dos Reinos'],
    ['Herói da Realidade', 'Aura de 9 m que protege os escolhidos dos efeitos de áreas de Tormenta. Nela, o Carisma tira dano e redução de dano das criaturas da Tormenta.', 'Herói de Arton'],
  ]],
  ['Herói Henshin', 98, 100, ['Armadura Especial', 'Uma armadura ou roupa vira o seu traje de combate, com +1 na Defesa e 1 a menos de penalidade.'], [
    ['Sequência de Transformação', 'O traje e uma arma, escudo ou esotérico ganham uma melhoria cada. Ação de movimento para os dois surgirem em você, de onde estiverem.', 'Vontade de Ferro'],
    ['Pose de Combate', 'Uma pose (lista na p. 100), mais uma por outro poder da distinção. Assumir uma gasta uma ação de movimento e 2 PM, com o traje vestido, e dura a cena.', 'Treinado em Luta; Sequência de Transformação', { p: 101, pede: 'Quais poses?' }],
    ['Montaria Especial', 'Ação de movimento e 2 PM: chama até o fim da cena uma montaria veterana ou um birrotor (p. 101).', 'Treinado em Cavalgar ou Pilotagem; Sequência de Transformação', { p: 101, pede: 'Qual montaria?' }],
    ['Pose Complexa', 'Duas poses ao mesmo tempo.', 'Ter duas poses de combate', { p: 101 }],
    ['Forma Final', 'Na transformação, 5 PM para cada item invocado ganhar um encanto até o fim da cena.', '4 outros poderes da distinção', { p: 101 }],
  ]],
  ['Improvisador de Lena', 102, 104, ['Código do Improvisador', 'Segue o Código da Paz (p. 116). Uma vez por cena, ação de movimento para improvisar uma ferramenta: gasta, ela dá +2 em um teste ou −1 PM em uma habilidade.'], [
    ['Gambiarra Mestra', 'Ação de movimento e 3 PM: até o fim da cena, Ofício serve no lugar de uma perícia.', 'Treinado em Investigação; Treinado em Ofício'],
    ['Poder Improvisado', 'Ação padrão e 3 PM: usa até o fim da cena um poder de classe ou geral cujos requisitos cumpra, como se o seu nível fosse o número de poderes da distinção.', 'Gambiarra Mestra'],
    ['Efeito Cenográfico', 'Ao causar dano não letal, 2 PM: capangas caem inconscientes e os outros ficam atordoados por uma rodada (Fortitude evita).', 'Poder Improvisado'],
    ['Habilidade Improvisada', 'Ação padrão e 3 PM: usa até o fim da cena uma habilidade de outra classe, menos Magias, com nível igual ao número de poderes da distinção.', 'Poder Improvisado'],
    ['Magia Improvisada', 'Ação completa e um teste de Inteligência: lança uma vez, na cena, uma magia de 1º círculo, sem contar como magia.', 'Treinado em Misticismo; Poder Improvisado'],
  ]],
  ['Inquisidor de Wynna', 105, 107, ['Padroeira Adotiva', 'Recebe Centelha Mágica e continua devoto do seu deus. Orar pode ensinar também magias arcanas de 1º círculo.'], [
    ['Golpe Purificador', 'No Golpe Divino, mais 2 PM: se acertar, também dissipa a magia do alvo, com o teste de ataque.', 'Abençoado; Golpe Divino'],
    ['Magia Sagrada', 'Em magia de dano, 2 PM por +2 na CD e +1d8. Outro poder da distinção deixa pagar +1 PM por mais 1d8.', 'Golpe Purificador; Orar'],
    ['Pira da Inquisição', 'Com a Aura Sagrada ativa, dissipa magias na área a cada turno, com Vontade. Quem as lançou sofre 1d8+1 por círculo.', 'Aura Sagrada; Golpe Purificador'],
    ['Refletir Magia', 'Passou numa resistência contra magia: 6 PM para devolvê-la a quem a lançou.', '2 outros poderes da distinção'],
    ['Veredito Inquisitorial', 'No Golpe Purificador, mais 6 PM: a próxima habilidade com PM que o alvo usar pode falhar (Vontade evita).', '4 outros poderes da distinção'],
  ]],
  ['Mestre de Armearia', 108, 110, ['Domínio da Pólvora', '+2 em perícias ligadas a armas de fogo e munição, menos ataque.'], [
    ['Prata da Casa', 'Fabrica armas de fogo em uma semana, e tem +1 no ataque e no dano com as que fez. Sobe 1 a cada dois outros poderes da distinção.', 'Balística'],
    ['Profissional Completo', 'Com arma de fogo que fabricou, ataca com Ofício (armeiro), e Maestria em Perícia vale nesses ataques.', 'Prata da Casa; Maestria em Perícia (armeiro)', { p: 111 }],
    ['Arma de Estimação', 'Uma arma de fogo que fabricou dá uma habilidade de 1º nível de outra classe, ligada a ataques, só com ela.', 'Profissional Completo; Ter feito três críticos no mesmo combate com a arma', { pede: 'Qual habilidade?' }],
    ['Inovação Tecnológica', 'Uma inovação (lista na p. 111) em uma arma de fogo, e passa a fabricar outras com inovações.', 'Prata da Casa', { p: 111, pede: 'Qual inovação?' }],
    ['Improvisar o Progresso', 'Ação completa e 2 PM: uma melhoria na arma de fogo que segura, até o fim da cena. +2 PM por uma inovação também.', 'Inovação Tecnológica; Ter feito três armas com melhorias exclusivas', { p: 111 }],
  ]],
  ['Numeromante', 112, 114, ['Matemágica para Iniciantes', 'Lançar magia com custo quadrado perfeito (1, 4, 9, 16…) dá −1 PM na próxima da cena.'], [
    ['Aplicar Constante M', '1d4 no começo da cena é a sua Constante M. Aprimoramento, +2 PM: quem falhar contra a magia sofre esse valor de penalidade na Defesa e nas resistências.', 'Treinado em Conhecimento; Treinado em Misticismo; Magias de 2º círculo'],
    ['Magicometria', 'Quando alguém usa magia com dados em alcance médio, Misticismo (CD 15 mais o custo) para rolar de novo um número de dados igual à Constante M.', 'Aplicar Constante M'],
    ['Correção do Desvio Padrão', 'Aprimoramento, +3 PM: dado da magia que cair abaixo da metade conta como metade do máximo.', 'Magicometria'],
    ['Função Metamágica de M', 'A Constante M vira 1d6. Uma vez por rodada, se ela sair num dado de magia em alcance médio, lança uma magia com ação livre.', 'Magicometria'],
    ['Matriz da Equação Final', 'Aprimoramento, +2 PM: rola um dado só do dano da magia e multiplica pela quantidade deles.', 'Correção do Desvio Padrão; Dois poderes de magia'],
  ]],
  ['Pacificador', 115, 117, ['Armas da Paz', 'Segue o Código da Paz (p. 116). Proficiente com armas não letais, e +1 no ataque e no dano não letal.'], [
    ['Combate Pacífico', 'Atingido no corpo a corpo, 1 PM por uma manobra para evitar o ataque. Se o inimigo errar, 1 PM por uma manobra contra ele. Cada uma, uma vez por rodada.', 'Treinado em Luta'],
    ['Dor sem Morte', 'Em ataque não letal, 1 PM: se acertar, o alvo fica fraco, frustrado ou lento (Fortitude evita). A CD sobe 1 por poder da distinção.', 'Combate Pacífico'],
    ['Golpe Paralisante', 'Ação padrão e 3 PM: paralisa uma criatura ao lado (Fortitude reduz para lenta). A CD sobe 1 por poder da distinção.', 'Dor sem Morte'],
    ['Presença do Bem', 'Ação de movimento e 1 PM: +2 na Defesa e nas resistências para você e aliados ao lado até o fim da cena, ou até causarem dano letal.', 'Combate Pacífico'],
    ['Pacificação', 'Vencer um inimigo sem matá-lo dá +10 PV e +2 PM até o fim da aventura, tantas vezes quantos os poderes da distinção.', 'Presença do Bem'],
  ]],
  ['Pregador', 118, 119, ['Vista Grossa', 'Ao violar as obrigações do seu deus, Religião (CD 10, mais 5 a cada uso na aventura) livra você do castigo.'], [
    ['Sincretismo Oportuno', 'Ação padrão e 3 PM: um poder concedido de outro deus até o fim da cena, seguindo também as obrigações dele.', 'Treinado em Enganação; Treinado em Religião; Devoto Fiel'],
    ['Está nas Escrituras', 'Falhou em Enganação ou Religião: 1 PM para repetir com a outra.', 'Sincretismo Oportuno', { p: 120 }],
    ['Abusar da Paciência', 'Religião (CD 15, mais 5 a cada uso no dia): até o fim da cena, lança uma magia divina que não conhece.', 'Está nas Escrituras; Magias de 2º círculo', { p: 120 }],
    ['Não Fui Eu', 'Alvo de uma ação hostil de alguém inteligente: 2 PM e Enganação contra a Vontade dele para ela falhar. Uma vez por criatura na cena.', 'Está nas Escrituras', { p: 120 }],
    ['Releitura Conveniente', '1 PM: usa até o fim da cena a arma preferida, a energia ou a devoção de outro deus.', 'Sincretismo Oportuno', { p: 120 }],
    ['Vender Indulgências', 'Aliados em alcance curto podem gastar 3 PM para refazer uma perícia, e você ganha 1 PM temporário por vez, até o número de poderes da distinção por cena.', 'Sincretismo Oportuno', { p: 120 }],
  ]],
  ['Sombra de Tenebra', 121, 123, ['Ameaça das Sombras', 'No escuro, Ataque Furtivo +1d6, que soma com o que já tiver.'], [
    ['Caminhar nas Trevas', `Lança Manto de Sombras, com uma ação menor a cada dois outros poderes da distinção. ${REPETIDA}`, 'Treinado em Acrobacia; Treinado em Furtividade; Passo Sombrio; Enxergar no escuro'],
    ['Miragem de Sombras', 'Aprende Criar Ilusão (Inteligência). Com três outros poderes da distinção, +2 PM faz as ilusões darem camuflagem leve em volta.', 'Caminhar nas Trevas'],
    ['Clone Sombrio', 'Ação padrão e 3 PM: um clone de 1 PV que causa 1d6 de frio por poder da distinção ou faz manobras. A cada dois outros poderes, pode pagar mais 3 PM por outro clone.', 'Treinado em Misticismo; Miragem de Sombras'],
    ['Moldar Sombra', 'Ação de movimento e 2 PM: cria uma arma, que causa trevas, ou uma ferramenta, com +1 no teste e mais 1 a cada dois outros poderes da distinção.', 'Miragem de Sombras'],
    ['Sombra Espreitadora', 'Chegar ao lado de alguém com Passo Sombrio e vencer em Acrobacia deixa o alvo desprevenido para o próximo ataque, com +1 por dado de dano.', 'Caminhar nas Trevas; Passo Sombrio'],
    ['Forma de Sombra', 'Sob Manto de Sombras, +1 por dado no dano de trevas. 1 PM: o ataque atinge criaturas normais, e o dano furtivo vira trevas.', 'Ataque Furtivo; Sombra Espreitadora'],
  ]],
  ['Sortudo de Nimb', 124, 126, ['Sorte Boba', 'Quando uma habilidade deixa rolar um dado de novo, rola dois e fica com o melhor.'], [
    ['Sorte Visitante', '1d8 no começo da cena: com 1, pode refazer qualquer teste até o fim dela. O dado cai um passo a cada dois outros poderes da distinção.', 'Sortudo ou Sorte dos Loucos; Devoto de Nimb'],
    ['Bênção de Nimb', 'Em tabelas e sorteios, como a confusão de Nimb, rola duas vezes e escolhe.', 'Sorte Visitante'],
    ['Caminhada Descuidada', 'Ao sofrer dano, 2 PM e Vontade para não sofrê-lo. Passar por 10 joga o dano em outra criatura.', 'Bênção de Nimb'],
    ['Sorte é o Que Se Faz', 'Uma vez por rodada, quando alguém em alcance curto faz um teste, 3 PM para rolar 1d20 e trocar os resultados. O que ficou com você serve num teste seu na cena.', 'Bênção de Nimb'],
    ['50/50', 'Ação de movimento e 5 PM por uma aura de 9 m, sustentada, em que todo teste é cara ou coroa. Cada sucesso dá 2 PM a você, e cada falha tira 2.', 'Sorte é o Que Se Faz'],
    ['Olha Só, Quem Diria?', 'Uma vez por cena, ação completa e 6 PM: surge um item mágico menor em alcance curto, até o fim dela.', '50/50'],
  ]],
  ['Sumo-Sacerdote', 127, 129, ['Autoridade Divina', 'É a autoridade máxima da igreja. Recebe Autoridade Eclesiástica ou, se já tem, +2 em Religião e na CD das magias divinas.'], [
    ['Proteção Divina', 'Passa sempre nas resistências contra magias divinas de devotos do seu deus.', 'Treinado em Religião; Devoto de um deus maior'],
    ['Bênção do Patrono', 'Um poder concedido do seu deus, mais um por outro poder da distinção. Ação de movimento para trocar um por outro.', 'Proteção Divina', { pede: 'Quais poderes concedidos?' }],
    ['Evolução Espiritual', '+5 PV, +2 PM e +1 na CD das magias divinas e dos poderes concedidos, por poder da distinção.', 'Proteção Divina'],
    ['Presente dos Deuses', 'Habilidade Magias como um clérigo de nível igual ao dobro dos poderes da distinção. Se já a tem, soma a Sabedoria no PM e no limite das magias divinas.', 'Bênção do Patrono'],
    ['Punição Divina', 'Ação padrão: tira as magias divinas e os poderes concedidos de um devoto do seu deus à vista (Vontade evita).', 'Bênção do Patrono'],
  ]],
  ['Taumaturgista', 130, 132, ['Auxiliar Divino', `Aprende Conjurar Monstro, Montaria Arcana ou Servos Invisíveis, como divina, e outra a cada dois poderes da distinção. ${REPETIDA}`], [
    ['Amigo de Outro Mundo', 'Um parceiro de outro plano. Ação de movimento e 2 PM para chamá-lo pela cena. Começa iniciante e sobe um nível a cada dois outros poderes da distinção.', 'Treinado em Religião; Magias de 3º círculo; Servo Divino', { pede: 'Qual parceiro?' }],
    ['Barganha Planar', 'Um efeito em 6 m quando o amigo chega: abissal (2d8+2 e abalados), celestial (4d8+4 PV temporários), elemental (2d12+2) ou feérico (−2 em Vontade).', 'Amigo de Outro Mundo', { pede: 'Abissal, celestial, elemental ou feérico?' }],
    ['Contrato Planar', 'Um segundo amigo de outro mundo, com a sua própria barganha.', 'Barganha Planar', { pede: 'Qual parceiro e barganha?' }],
    ['Invocação Corrompida', 'Amigos corrompidos pela Tormenta tiram 2d4 PM em 6 m ao chegar (resistência reduz). Com um deles presente, +5 em Percepção e ninguém o flanqueia.', 'Amigo de Outro Mundo; 2 poderes da Tormenta'],
    ['Titereiro Planar', 'Dá ordens ao monstro de Conjurar Monstro com ação de movimento, e a magia não conta no limite das sustentadas.', 'Conjurar Monstro; Amigo de Outro Mundo'],
  ], 'Qual magia?'],
  ['Teurgista Hermético', 133, 135, ['Princípio Hermético', 'As suas magias contam como arcanas e divinas ao mesmo tempo, e você também.'], [
    ['Conjuração Unificada', 'Um só atributo-chave para todas as magias, menos no cálculo de PM. As restrições de um tipo passam a valer para os dois.', 'Treinado em Misticismo; Treinado em Religião; Magias arcanas; Magias divinas', { pede: 'Qual atributo?' }],
    ['Conhecimento Adaptável', 'Falhou em Misticismo ou Religião: 1 PM para repetir com a outra.', 'Conjuração Unificada'],
    ['Teurgia Aplicada', 'Soma o número de poderes da distinção no nível de uma classe arcana e de uma divina, até o seu nível, para o limite de PM e os círculos.', 'Conjuração Unificada'],
    ['Vontade sobre Matéria', '+1 PM: a magia ignora imunidades e resistências à escola ou ao tipo dela.', 'Teurgia Aplicada'],
    ['Zênite Teúrgico', 'Magia de dano aproveita efeitos de qualquer tipo de dano, como se fosse de todos.', 'Conhecimento Adaptável; Teurgia Aplicada'],
  ]],
  ['Tibarita', 136, 138, ['Poder Monetário', 'Tibares de ouro pagam PM: 1 cada, até o Carisma por uso e o nível por dia. Quem já tinha a habilidade ganha +5 no limite do dia.'], [
    ['O Preço do Sucesso', 'Compra o resultado do dado em um teste de perícia, por T$ 100 cada ponto.', 'Devoto de Tibar; Car 3'],
    ['Faro para Tesouro', 'Rola duas vezes as chances de ganhar dinheiro e escolhe.', 'O Preço do Sucesso'],
    ['Gostei, Vou Comprar!', 'Ao ver alguém em alcance curto usar uma habilidade de classe, 6 PM para usá-la até o fim da cena, com o Carisma.', 'O Preço do Sucesso; Ter gasto T$ 100.000 na carreira'],
    ['Revirar os Bolsos', 'Em cada cena, o primeiro tibar de ouro gasto paga 1d4 PM.', 'O Preço do Sucesso'],
    ['Saúde Comprada', 'Ação completa e tibares de ouro até o Carisma: cada um cura 3d8 PV de alguém ao lado, ou uma condição.', 'O Preço do Sucesso'],
  ]],
  ['Tirano do Terceiro', 139, 141, ['Companheiro Dragão', 'Um dragão jovem como montaria iniciante. Vira veterano com três poderes da distinção e mestre com os cinco.'], [
    ['Aspecto de Kallyadranoch', 'Imune à aura aterradora de dragões, e redução 10 contra o dano do sopro do seu. Escamas Dracônicas passa a dar +5.', 'Devoto de Kallyadranoch; Treinado em Cavalgar'],
    ['Ira Dracônica', '3 PM: até o fim da cena, redução de dano 5 e +2 no ataque, no dano e na CD do sopro e das magias.', 'Treinado em Luta; Aspecto de Kallyadranoch'],
    ['Dádivas do Dragão', 'Uma magia divina de 1º círculo (Sabedoria), e outra a cada dois outros poderes da distinção. Conjurador divino pode escolher de qualquer círculo que lança.', 'Treinado em Religião; Ira Dracônica', { pede: 'Quais magias?' }],
    ['Sopro Compartilhado', 'Recebe Baforada Dracônica do elemento do seu dragão. Se já tem, dois dados a mais e escolha entre um alvo ou um cone.', 'Ira Dracônica'],
    ['Apoteose do Terceiro', 'Sob Ira Dracônica, ação completa e 10 PM para se fundir ao dragão enquanto sustentar: Grande, voo de 18 m, imune ao sopro dele, mordida e +2 em Força, Constituição, Inteligência e Carisma.', 'Dádivas do Dragão; Sopro Compartilhado'],
  ], 'Qual dragão?'],
]

function montar([nome, pagina, paginaMarca, marca, poderes, pede]: Dados, livro: Livro): Distincao {
  const id = idDe(nome)
  return {
    id, nome, livro, pagina, paginaMarca, marca, pede,
    poderes: poderes.map(([n, texto, pre, x]) => ({
      id: `${id}/${idDe(n)}`, nome: n, texto, pagina: x?.p ?? paginaMarca, tormenta: x?.tormenta, varias: x?.varias, pede: x?.pede,
      pre: pre.split('; ').filter(Boolean),
    })),
  }
}

export const DISTINCOES: Distincao[] = [...HEROIS.map((d) => montar(d, 'Heróis de Arton')), ...DEUSES.map((d) => montar(d, 'Deuses de Arton'))].sort((a, b) =>
  a.nome.localeCompare(b.nome, 'pt-BR'),
)

export const distincaoDe = (id: string | undefined): Distincao | undefined => DISTINCOES.find((d) => d.id === id)
