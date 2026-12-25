import { idDe, type Livro } from './livros'
import { ATRIBUTOS, type AtributoId } from './sheet'

/**
 * Raças de Tormenta20 para a criação de personagem: modificadores de atributo e benefícios.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam os `id` de raças, grupos e opções; mudar um deles perde a escolha de quem já foi criado.
 */

export type Mods = Partial<Record<AtributoId, number>>
/** Bônus que o jogador distribui: `valor` em `quantos` atributos diferentes, fora os de `exceto`. */
type Livres = { quantos: number; valor: number; exceto?: AtributoId[] }
type Beneficio = [nome: string, texto: string]
export type Mudancas = Partial<Record<AtributoId, AtributoId>>

export type Opcao = {
  id: string
  nome: string
  mods?: Mods
  livres?: Livres
  beneficios?: Beneficio[]
  /** Opções (de outros grupos) que não combinam com esta. */
  exclui?: string[]
  /** Nomes dos benefícios que esta opção substitui. */
  troca?: string[]
}

/** Uma escolha que a raça pede, entre opções fechadas. */
export type Grupo = {
  id: string
  nome: string
  quantos: number
  /** Dá para marcar mais que `quantos`, até este limite; as de fora da conta gastam poderes. */
  ate?: number
  /** Pode ficar sem escolha. */
  opcional?: true
  opcoes: Opcao[]
}

export type Raca = {
  id: string
  nome: string
  livro: Livro
  pagina: number
  mods?: Mods
  livres?: Livres
  beneficios: Beneficio[]
  grupos?: Grupo[]
}

/** O que a ficha guarda (`sheet.raca`). Os modificadores já estão somados nos atributos. */
export type RacaEscolhida = {
  id: string
  livres?: AtributoId[]
  opcoes?: Record<string, string[]>
  /** Raças Abertas (Heróis de Arton, p. 281): para onde vai cada modificador fixo que mudou de atributo. */
  abertos?: Mudancas
  /** Escolhas abertas: perícias, poder, magia… */
  notas?: string
}

// Textos que se repetem em várias raças -------------------------------------------------------------------

const FARO: Beneficio = ['Faro', 'Inimigo em alcance curto que você não vê não o deixa desprevenido, e a camuflagem total dele só dá 20% de chance de falha.']
const MEDO_DE_ALTURA: Beneficio = ['Medo de Altura', 'Fica abalado quando está ao lado de uma queda de 3 m ou mais.']
const arma = (nome: string, dano: string, titulo = nome): Beneficio => [
  titulo,
  `Arma natural (${dano}, crítico x2). Uma vez por rodada, ao agredir com outra arma, 1 PM dá um ataque extra com ela.`,
]
const garras = (nome: string, onde: string): Beneficio => [
  nome,
  `Duas armas naturais de garras ${onde} (1d6 cada, corte, crítico x2). Uma vez por rodada, ao agredir com uma arma, 1 PM dá um ataque extra com uma garra livre. Também servem de arma secundária (ex.: Estilo de Duas Armas).`,
]
const MAOS_ADAPTADAS = 'Só empunha itens mágicos ou adaptados para você (1 dia e mais 50% do preço). Os itens iniciais e os da origem já vêm adaptados.'
const REPETIDA = 'Se aprender de novo, ela custa −1 PM.'
const EMPUNHADURA = 'Com arma feita para uma categoria de tamanho acima da sua, a penalidade no ataque cai para −2.'

const magias = (nomes: string[]): Opcao[] => nomes.map((nome) => ({ id: idDe(nome), nome }))

const ELEMENTOS: Opcao[] = [
  { id: 'agua', nome: 'Água (frio)' },
  { id: 'ar', nome: 'Ar (eletricidade)' },
  { id: 'fogo', nome: 'Fogo (fogo)' },
  { id: 'terra', nome: 'Terra (ácido)' },
]

// Livro base, capítulo 1 ------------------------------------------------------------------------------------

const OSTEON_NATUREZA: Beneficio[] = [
  ['Natureza Esquelética', 'Morto-vivo com visão no escuro e imunidade a cansaço, efeitos metabólicos, trevas e veneno. Não respira, não come e não dorme. Cura mágica de luz causa dano em você, dano de trevas recupera PV, e itens de alimentação não fazem efeito.'],
  ['Preço da Não Vida', 'Precisa de 8 horas sob as estrelas ou no subterrâneo para recuperar PV e PM (sempre em condição normal). Sem isso, sofre os efeitos de fome.'],
]
const TROG_COMUM: Beneficio[] = [
  ['Mau Cheiro', 'Ação padrão e 2 PM: quem está em alcance curto (menos trogs) fica enjoado por 1d6 rodadas. Fortitude (CD Con) evita e dá imunidade por um dia.'],
  arma('mordida', '1d6, perfuração', 'Mordida'),
  ['Sangue Frio', 'Sofre 1 ponto de dano a mais por dado de dano de frio.'],
]
const CRIA_TORMENTA = 'Monstro, com +5 em testes de resistência contra efeitos de lefeu e da Tormenta.'

/** Suraggel variantes (Deuses de Arton, p. 36 e 37): cada uma troca a habilidade da herança comum. */
const PLANARES: Opcao[] = (
  [
    ['Al-Gazara', 'Sorteie um atributo: ele recebe +1. O site não soma: ajuste na ficha.'],
    ['Arbória', 'Recebe Forma Selvagem, do druida, só para a forma ágil, a sorrateira ou a veloz. Se receber de novo, essa forma custa −1 PM.'],
    ['Chacina', 'Recebe Forma Selvagem, do druida, só para a forma feroz ou a resistente. Se receber de novo, essa forma custa −1 PM.'],
    ['Deathok', '+2 em duas perícias, que você troca toda manhã. O site não soma.'],
    ['Drashantyr', '+1 PM e redução 5 contra ácido, eletricidade, fogo, frio, luz e trevas.'],
    ['Kundali', '+2 na Defesa e em manobras de combate.'],
    ['Magika', `Lança uma magia arcana de 1º círculo (Inteligência ou Carisma). ${REPETIDA}`],
    ['Nivenciuén', '+2 em Misticismo, e Graça de Glórienn ou Sangue Mágico, dos elfos. O PM de Sangue Mágico o site não soma.'],
    ['Odisseia', '+2 em Iniciativa e Percepção, e carrega 2 espaços a mais.'],
    ['Ordine', '+2 em Intuição, Investigação e testes em que escolhe 0, 10 ou 20.'],
    ['Pelágia', 'Três perícias à escolha: com 1 PM, escolhe 10 nelas mesmo sob pressão, menos para atacar.'],
    ['Pyra', '2 PM para refazer uma resistência, ou o teste de atributo que livra de uma condição.'],
    ['Ramknal', 'Duas entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem: 2 PM dão +5 em um teste delas.'],
    ['Serena', '+2 na Defesa e nas resistências contra quem você ainda não feriu nem prejudicou na cena.'],
    ['Skerry', '1 PM em um teste de Ofício: conta como treinado ou rola dois dados e fica com o melhor.'],
    ['Solaris', 'De dia, +1 em todas as perícias, ou +2 direto sob o sol.'],
    ['Sombria', 'À noite, +1 em todas as perícias, ou +2 onde não houver luz artificial.'],
    ['Sora', '+2 em Nobreza, Vontade e testes estendidos.'],
    ['Terápolis', '+2 em Intuição e Vontade. Testa contra ilusões só de vê-las, sem interagir.'],
    ['Venomia', '+2 em Enganação e para escapar de manobras e de efeitos de movimento.'],
    ['Vitalia', '+5 PV por patamar, e o descanso cura como se fosse uma categoria melhor.'],
    ['Werra', '+1 no ataque com armas, e proficiência com armas marciais ou com duas exóticas.'],
  ] as Beneficio[]
).map(([plano, texto]) => ({ id: idDe(plano), nome: plano, beneficios: [[`Herança de ${plano}`, texto]], troca: ['Luz Sagrada', 'Sombras Profanas'] }))

const BASE: Omit<Raca, 'livro'>[] = [
  {
    id: 'humano', nome: 'Humano', pagina: 19, livres: { quantos: 3, valor: 1 },
    beneficios: [['Versátil', 'Treinado em duas perícias à escolha, de qualquer classe. Pode trocar uma delas por um poder geral.']],
  },
  {
    id: 'anao', nome: 'Anão', pagina: 20, mods: { con: 2, sab: 1, des: -1 },
    beneficios: [
      ['Conhecimento das Rochas', 'Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo.'],
      ['Devagar e Sempre', 'Deslocamento de 6 m, que armadura e excesso de carga não reduzem.'],
      ['Duro como Pedra', '+3 PV no 1º nível e +1 PV por nível seguinte.'],
      ['Tradição de Heredrimm', 'Machados, martelos, marretas e picaretas são armas simples para você, com +2 nos ataques.'],
    ],
  },
  {
    id: 'dahllan', nome: 'Dahllan', pagina: 21, mods: { sab: 2, des: 1, int: -1 },
    beneficios: [
      ['Amiga das Plantas', `Lança Controlar Plantas (Sabedoria). ${REPETIDA}`],
      ['Armadura de Allihanna', 'Ação de movimento e 1 PM: +2 na Defesa até o fim da cena.'],
      ['Empatia Selvagem', 'Comunica-se com animais e usa Adestramento para mudar a atitude deles e persuadi-los. Se receber de novo, +2 em Adestramento.'],
    ],
  },
  {
    id: 'elfo', nome: 'Elfo', pagina: 22, mods: { int: 2, des: 1, con: -1 },
    beneficios: [
      ['Graça de Glórienn', 'Deslocamento de 12 m.'],
      ['Sangue Mágico', '+1 PM por nível.'],
      ['Sentidos Élficos', 'Visão na penumbra e +2 em Misticismo e Percepção.'],
    ],
  },
  {
    id: 'goblin', nome: 'Goblin', pagina: 23, mods: { des: 2, int: 1, car: -1 },
    beneficios: [
      ['Engenhoso', 'Não sofre penalidade em perícias por falta de ferramentas. Com a ferramenta certa, +2 no teste.'],
      ['Espelunqueiro', 'Visão no escuro e escalada igual ao deslocamento em terra.'],
      ['Peste Esguia', 'Tamanho Pequeno, mas com deslocamento de 9 m.'],
      ['Rato das Ruas', '+2 em Fortitude. A recuperação de PV e PM nunca fica abaixo do seu nível.'],
    ],
  },
  {
    id: 'lefou', nome: 'Lefou', pagina: 24, mods: { car: -1 }, livres: { quantos: 3, valor: 1, exceto: ['car'] },
    beneficios: [
      ['Cria da Tormenta', CRIA_TORMENTA],
      ['Deformidade', '+2 em duas perícias à escolha; cada bônus conta como poder da Tormenta, menos para a perda de Carisma. Pode trocar um deles por um poder da Tormenta.'],
    ],
  },
  {
    id: 'minotauro', nome: 'Minotauro', pagina: 25, mods: { for: 2, con: 1, sab: -1 },
    beneficios: [arma('chifres', '1d6, perfuração', 'Chifres'), ['Couro Rígido', '+1 na Defesa.'], FARO, MEDO_DE_ALTURA],
  },
  {
    id: 'qareen', nome: 'Qareen', pagina: 26, mods: { car: 2, int: 1, sab: -1 },
    beneficios: [
      ['Desejos', 'Magia que alguém pediu desde o seu último turno custa −1 PM.'],
      ['Resistência Elemental', 'Redução 10 contra o tipo de dano da sua ascendência.'],
      ['Tatuagem Mística', `Lança uma magia de 1º círculo à escolha (Carisma). ${REPETIDA}`],
    ],
    grupos: [
      {
        id: 'ascendencia', nome: 'Ascendência', quantos: 1,
        opcoes: [...ELEMENTOS, { id: 'luz', nome: 'Luz (luz)' }, { id: 'trevas', nome: 'Trevas (trevas)' }],
      },
    ],
  },
  {
    id: 'golem', nome: 'Golem', pagina: 27, mods: { for: 2, con: 1, car: -1 },
    beneficios: [
      ['Chassi', 'Deslocamento de 6 m, que armadura e carga não reduzem. +2 na Defesa e penalidade de armadura −2. Leva um dia para pôr ou tirar armadura, que não conta no limite de itens usados.'],
      ['Criatura Artificial', 'Construto com visão no escuro e imunidade a cansaço, efeitos metabólicos e veneno. Não respira, não come e não dorme. Cura mundana e alimentação não funcionam; Ofício (artesão) entra no lugar de Cura. Precisa ficar 8 horas inerte por dia para recuperar PV e PM.'],
      ['Fonte Elemental', 'Imune ao tipo de dano do seu elemento. Dano mágico desse tipo cura metade do valor em PV.'],
      ['Propósito de Criação', 'Não tem origem, mas recebe um poder geral à escolha.'],
    ],
    grupos: [{ id: 'fonte', nome: 'Elemento', quantos: 1, opcoes: ELEMENTOS }],
  },
  {
    id: 'hynne', nome: 'Hynne', pagina: 28, mods: { des: 2, car: 1, for: -1 },
    beneficios: [
      ['Arremessador', 'O dano com funda e armas de arremesso, à distância, aumenta em um passo.'],
      ['Pequeno e Rechonchudo', 'Tamanho Pequeno e deslocamento de 6 m. +2 em Enganação, e pode usar Destreza em Atletismo.'],
      ['Sorte Salvadora', '1 PM para rolar de novo um teste de resistência.'],
    ],
  },
  {
    id: 'kliren', nome: 'Kliren', pagina: 28, mods: { int: 2, car: 1, for: -1 },
    beneficios: [
      ['Híbrido', 'Treinado em uma perícia à escolha, de qualquer classe.'],
      ['Engenhosidade', '2 PM para somar a Inteligência num teste de perícia (menos ataque). Se receber de novo, custa −1 PM.'],
      ['Ossos Frágeis', 'Sofre 1 ponto de dano a mais por dado de dano de impacto.'],
      ['Vanguardista', 'Proficiência em armas de fogo e +2 em um Ofício à escolha.'],
    ],
  },
  {
    id: 'medusa', nome: 'Medusa', pagina: 28, mods: { des: 2, car: 1 },
    beneficios: [
      ['Cria de Megalokk', 'Monstro com visão no escuro.'],
      ['Natureza Venenosa', 'Resistência a veneno +5. Ação de movimento e 1 PM: envenena a arma que está usando (perda de 1d12 PV), até acertar um ataque ou acabar a cena.'],
      ['Olhar Atordoante', 'Ação de movimento e 1 PM: uma criatura em alcance curto fica atordoada por uma rodada (Fortitude CD Car evita). Uma vez por cena em cada criatura.'],
    ],
  },
  {
    id: 'osteon', nome: 'Osteon', pagina: 29, mods: { con: -1 }, livres: { quantos: 3, valor: 1, exceto: ['con'] },
    beneficios: [
      ['Armadura Óssea', 'Redução 5 contra corte, frio e perfuração.'],
      ['Memória Póstuma', 'Treinado em uma perícia ou um poder geral à escolha. Ou então era de outra raça humanoide: ganha uma habilidade dela, e o tamanho, se não for Médio.'],
      ...OSTEON_NATUREZA,
    ],
  },
  {
    id: 'sereia', nome: 'Sereia/Tritão', pagina: 29, livres: { quantos: 3, valor: 1 },
    beneficios: [
      ['Canção dos Mares', `Lança as duas magias escolhidas (Carisma). ${REPETIDA}`],
      ['Mestre do Tridente', 'Tridente é arma simples para você. +2 no dano com azagaias, lanças e tridentes.'],
      ['Transformação Anfíbia', 'Respira na água e tem natação de 12 m. Em terra a cauda vira pernas (9 m). Mais de um dia sem contato com água impede recuperar PM com descanso.'],
    ],
    grupos: [
      { id: 'magias', nome: 'Canção dos Mares', quantos: 2, opcoes: magias(['Amedrontar', 'Comando', 'Despedaçar', 'Enfeitiçar', 'Hipnotismo', 'Sono']) },
    ],
  },
  {
    id: 'silfide', nome: 'Sílfide', pagina: 30, mods: { car: 2, des: 1, for: -2 },
    beneficios: [
      ['Asas de Borboleta', 'Tamanho Minúsculo. Paira a 1,5 m do chão com 9 m de deslocamento, ignora terreno difícil e não sofre dano de queda se estiver consciente. 1 PM por rodada para voar 12 m.'],
      ['Espírito da Natureza', 'Espírito com visão na penumbra, que fala com animais.'],
      ['Magia das Fadas', `Lança as duas magias escolhidas (Carisma). ${REPETIDA}`],
    ],
    grupos: [{ id: 'magias', nome: 'Magia das Fadas', quantos: 2, opcoes: magias(['Criar Ilusão', 'Enfeitiçar', 'Luz', 'Sono']) }],
  },
  {
    id: 'suraggel', nome: 'Suraggel', pagina: 30,
    beneficios: [['Herança Divina', 'Espírito com visão no escuro.']],
    grupos: [
      {
        id: 'heranca', nome: 'Herança', quantos: 1,
        opcoes: [
          { id: 'aggelus', nome: 'Aggelus', mods: { sab: 2, car: 1 }, beneficios: [['Luz Sagrada', `+2 em Diplomacia e Intuição. Lança Luz, como divina (Carisma). ${REPETIDA}`]] },
          { id: 'sulfure', nome: 'Sulfure', mods: { des: 2, int: 1 }, beneficios: [['Sombras Profanas', `+2 em Enganação e Furtividade. Lança Escuridão, como divina (Inteligência). ${REPETIDA}`]] },
        ],
      },
      { id: 'planar', nome: 'Herança de um plano, no lugar de Luz Sagrada ou Sombras Profanas (Deuses de Arton, p. 36)', quantos: 1, opcional: true, opcoes: PLANARES },
    ],
  },
  {
    id: 'trog', nome: 'Trog', pagina: 31, mods: { con: 2, for: 1, int: -1 },
    beneficios: [...TROG_COMUM, ['Reptiliano', 'Monstro com visão no escuro e +1 na Defesa. Sem armadura nem roupas pesadas, +5 em Furtividade.']],
  },
]

// Ameaças de Arton, Apêndice A ------------------------------------------------------------------------------

const CRIATURA_ARTIFICIAL: Beneficio = ['Criatura Artificial', BASE.find((r) => r.id === 'golem')!.beneficios[1][1]]
const PROPOSITO = BASE.find((r) => r.id === 'golem')!.beneficios[3]
const ACOPLADA = 'Leva um dia para pôr ou tirar armadura, que não conta no limite de itens usados.'
const PESADO = 'Deslocamento de 6 m, que armadura e carga não reduzem.'

const FONTES: Grupo = {
  id: 'fonte', nome: 'Fonte de energia', quantos: 1,
  opcoes: [
    { id: 'alquimica', nome: 'Alquímica', beneficios: [['Fonte Alquímica', 'Ação padrão para ingerir um item alquímico e recuperar 1 PM.']] },
    ...ELEMENTOS.map((e): Opcao => ({
      ...e, nome: `Elemental: ${e.nome}`,
      beneficios: [['Fonte Elemental', 'Imune ao tipo de dano do seu elemento. Dano mágico desse tipo cura metade do valor em PV.']],
    })),
    { id: 'sagrada', nome: 'Sagrada', beneficios: [['Fonte Sagrada', `Lança uma magia divina de 1º círculo à escolha (Sabedoria). ${REPETIDA} Alguém treinado em Religião troca a magia com um ritual de um dia e um pergaminho.`]] },
    { id: 'vapor', nome: 'Vapor', beneficios: [['Fonte a Vapor', 'Imune a fogo: em vez do dano, +4,5 m de deslocamento por 1 rodada. Dano de frio o deixa lento por 1 rodada. Ação padrão e PM: cone de 4,5 m com 1d6 de fogo por PM, e as vítimas ficam em chamas (Reflexos CD Con reduz à metade e evita a condição).']] },
  ],
}

const GOLEM_DESPERTO: Omit<Raca, 'livro'> = {
  id: 'golem-desperto', nome: 'Golem desperto', pagina: 134, mods: { for: 1, car: -1 },
  beneficios: [CRIATURA_ARTIFICIAL, PROPOSITO],
  grupos: [
    {
      id: 'chassi', nome: 'Chassi', quantos: 1,
      opcoes: [
        { id: 'barro', nome: 'Barro', mods: { con: 2 }, beneficios: [['Chassi de Barro', `Terreno difícil não o atrasa, e passa sozinho em Acrobacia para espaços apertados. Mais de um dia sem água impede recuperar PM com descanso. ${ACOPLADA}`]] },
        { id: 'bronze', nome: 'Bronze', livres: { quantos: 2, valor: 1 }, beneficios: [['Chassi de Bronze', 'Armadura pesada e carga não reduzem o deslocamento. A armadura não é acoplada: veste no tempo normal e conta no limite de itens.']] },
        { id: 'carne', nome: 'Carne', mods: { con: 2, for: 1, car: -1 }, exclui: ['agua', 'fogo', 'vapor'], beneficios: [['Chassi de Carne', `${PESADO} Imune a metamorfose e trevas. Dano mágico de fogo e frio o deixa lento por 1d4 rodadas. ${ACOPLADA}`]] },
        { id: 'espelhos', nome: 'Espelhos', mods: { car: 2, sab: 1, con: -1 }, beneficios: [['Chassi de Espelhos', `1 PM para copiar uma habilidade de classe que você viu ser usada em alcance curto, até o fim do seu próximo turno (com o seu Carisma). Uma cópia por vez. ${ACOPLADA}`]] },
        { id: 'ferro', nome: 'Ferro', mods: { for: 1, con: 1 }, beneficios: [['Chassi de Ferro', `${PESADO} +2 na Defesa e penalidade de armadura −2. ${ACOPLADA}`]] },
        { id: 'gelo', nome: 'Gelo eterno', mods: { con: 2 }, exclui: ['fogo', 'vapor'], beneficios: [['Chassi de Gelo Eterno', `${PESADO} Imune a frio e redução de fogo 10. ${ACOPLADA}`]] },
        { id: 'pedra', nome: 'Pedra', mods: { con: 2 }, beneficios: [['Chassi de Pedra', `${PESADO} Não pode correr. Redução 5 contra corte, fogo e perfuração. ${ACOPLADA}`]] },
        { id: 'sucata', nome: 'Sucata', mods: { for: 1, con: 1 }, beneficios: [['Chassi de Sucata', `${PESADO} Com cuidados prolongados de Ofício (artesão), recupera +2 PV por nível no dia, em vez de +1. ${ACOPLADA}`]] },
      ],
    },
    FONTES,
    {
      id: 'tamanho', nome: 'Tamanho', quantos: 1,
      opcoes: [
        { id: 'pequeno', nome: 'Pequeno', mods: { des: 1 } },
        { id: 'medio', nome: 'Médio' },
        { id: 'grande', nome: 'Grande', mods: { des: -1 } },
      ],
    },
  ],
}

const HERANCAS: Opcao[] = [
  {
    id: 'bufalo', nome: 'Búfalo', mods: { for: 1 },
    beneficios: [arma('chifres', '1d6, perfuração', 'Chifres'), FARO, ['Marrada Impressionante', '+2 em ataques de investida e em testes de empurrar. Pode usar Força em Intimidação.']],
  },
  {
    id: 'coelho', nome: 'Coelho', mods: { des: 1 },
    beneficios: [
      ['Patas Ligeiras', 'Deslocamento de 12 m. Na investida e ao correr, não precisa ir em linha reta.'],
      ['Pé de Coelho', '1 PM para rolar dois dados e usar o melhor num teste de perícia de Destreza (menos ataque).'],
      ['Senso de Preservação', 'Visão na penumbra e +2 em Percepção e Reflexos.'],
    ],
  },
  {
    id: 'coruja', nome: 'Coruja', mods: { sab: 1 },
    beneficios: [
      ['Espreitador', 'Visão no escuro e +2 em Percepção e Vontade.'],
      garras('Garras', 'nas mãos'),
      ['Sapiência', `Lança uma magia de adivinhação de 1º círculo à escolha (Sabedoria). ${REPETIDA}`],
    ],
  },
  {
    id: 'crocodilo', nome: 'Crocodilo', mods: { con: 1 },
    beneficios: [
      ['Mordida Poderosa', `${arma('mordida', '1d6, perfuração')[1]} +2 para agarrar com ela.`],
      ['Predador Aquático', 'Natação de 6 m, +1 na Defesa e +2 em Furtividade.'],
      ['Surto Reptiliano', 'Uma vez por cena, 1 PM por uma ação de movimento a mais no seu turno.'],
    ],
  },
  {
    id: 'gato', nome: 'Gato', mods: { car: 1 },
    beneficios: [
      ['As Muitas Vidas de um Gato', 'Soma o Carisma em Acrobacia e nos testes de Constituição para estabilizar sangramento. Consciente, reduz o dano de queda em 3d6.'],
      garras('Garras', 'nas mãos'),
      ['Sentidos Felinos', 'Visão na penumbra e +2 em Furtividade e Percepção.'],
    ],
  },
  {
    id: 'hiena', nome: 'Hiena', mods: { sab: 1 },
    beneficios: [['Destemor', '+2 no dano e em testes de resistência contra criaturas maiores que você.'], FARO, arma('mordida', '1d6, perfuração', 'Mordida')],
  },
  {
    id: 'leao', nome: 'Leão', mods: { for: 1 },
    beneficios: [
      arma('mordida', '1d8, perfuração', 'Mordida'),
      ['Rugido Imponente', 'Ação de movimento e 1 PM: inimigos em alcance curto sofrem −2 no dano por 1 rodada. Efeito de medo.'],
      ['Sentidos da Realeza', 'Visão na penumbra e +2 em Intimidação e Percepção.'],
    ],
  },
  {
    id: 'lobo', nome: 'Lobo', mods: { car: 1 },
    beneficios: [FARO, arma('mordida', '1d6, perfuração', 'Mordida'), ['Táticas de Matilha', '+2 no dano e na margem de ameaça contra quem você está flanqueando.']],
  },
  {
    id: 'morcego', nome: 'Morcego', mods: { des: 1 },
    beneficios: [
      ['Asas', 'Paira a 1,5 m do chão com 9 m de deslocamento, ignora terreno difícil e não sofre dano de queda se estiver consciente. Sem armadura pesada, 1 PM por rodada para voar 12 m. De asas abertas, ocupa o espaço de um tamanho maior.'],
      ['Criatura da Noite', 'Visão no escuro e +2 em Furtividade e Percepção.'],
      ['Ecolocalização', '1 PM por percepção às cegas em alcance médio, por 1 rodada.'],
    ],
  },
  {
    id: 'raposa', nome: 'Raposa', mods: { int: 1 },
    beneficios: [
      ['Agarra-me Se Puderes', 'Deslocamento de 12 m e visão na penumbra.'],
      ['Esperteza Vulpina', '+2 em duas perícias de Inteligência ou Carisma à escolha.'],
      FARO,
    ],
  },
  {
    id: 'serpente', nome: 'Serpente', mods: { int: 1 },
    beneficios: [
      ['Arborícola', 'Escalada de 6 m e +2 em Furtividade.'],
      ['Constritor', '+2 para agarrar e no dano contra quem você está agarrando.'],
      ['Instintos Traiçoeiros', 'Visão no escuro, +2 em Diplomacia e +2 na CD dos seus efeitos mentais.'],
    ],
  },
  {
    id: 'urso', nome: 'Urso', mods: { con: 1 },
    beneficios: [['Abraço de Urso', 'Tamanho Grande. Pode usar Constituição em Intimidação.'], FARO, arma('mordida', '1d8, perfuração', 'Mordida')],
  },
]

const AMEACAS: Omit<Raca, 'livro'>[] = [
  {
    id: 'bugbear', nome: 'Bugbear', pagina: 79, mods: { for: 2, des: 1, car: -1 },
    beneficios: [
      ['Empunhadura Poderosa', `${EMPUNHADURA} Se receber de novo, cai para 0, e pode usar armas de até duas categorias acima com −5.`],
      ['Saborear Pavor', 'Pode usar Força em Intimidação. Em alcance curto de alguém abalado ou apavorado, ganha no ataque um bônus igual à penalidade dessa condição.'],
      ['Sentidos de Predador', 'Faro e visão no escuro.'],
    ],
  },
  {
    id: 'centauro', nome: 'Centauro', pagina: 105, mods: { sab: 2, for: 1, int: -1 },
    beneficios: [
      ['Avantajado', 'Tamanho Grande e deslocamento de 12 m.'],
      arma('cascos', '1d8, impacto', 'Cascos'),
      ['Ginete Natural', 'Conta como montado para investidas e armas, e pode escolher Carga de Cavalaria sem os pré-requisitos. Não usa montaria; levando um cavaleiro, −2 em testes e condição ruim para lançar magias.'],
      MEDO_DE_ALTURA,
    ],
  },
  {
    id: 'ceratops', nome: 'Ceratops', pagina: 265, mods: { con: 2, for: 1, des: -1, int: -1 },
    beneficios: [
      arma('chifres', '1d8, perfuração', 'Chifres'),
      ['Papel Tribal', 'Treinado em Cura, Intimidação, Ofício ou Sobrevivência.'],
      ['Paquidérmico', 'Tamanho Grande e +1 na Defesa. Pode usar Força em Intimidação.'],
      MEDO_DE_ALTURA,
    ],
    grupos: [
      {
        id: 'papel', nome: 'Papel Tribal', quantos: 1,
        opcoes: [{ id: 'cura', nome: 'Cura' }, { id: 'intimidacao', nome: 'Intimidação' }, { id: 'oficio', nome: 'Ofício' }, { id: 'sobrevivencia', nome: 'Sobrevivência' }],
      },
    ],
  },
  {
    id: 'elfo-do-mar', nome: 'Elfo-do-mar', pagina: 316, mods: { des: 2, con: 1, int: -1 },
    beneficios: [
      ['Arsenal do Oceano', 'Proficiência em arpão, rede e tridente, com +2 nos ataques. Se receber a proficiência de novo, pode tratar a arma como leve.'],
      ['Cria das Águas', 'Natação igual ao deslocamento em terra e visão na penumbra. Na água, percepção às cegas e +2 na Defesa, em Furtividade e em Sobrevivência.'],
      ['Dependência de Água', 'Mais de um dia sem contato com água impede recuperar PM com descanso.'],
    ],
  },
  {
    id: 'finntroll', nome: 'Finntroll', pagina: 339, mods: { int: 2, con: 1, for: -1 },
    beneficios: [
      ['Corpo Vegetal', 'Monstro com visão no escuro e natureza vegetal: imune a atordoamento e metamorfose, mas afetado por efeitos contra plantas monstruosas.'],
      ['Presença Arcana', '+2 em Misticismo e resistência a magia +2.'],
      ['Regeneração Vegetal', 'Uma vez por rodada, 1 PM recupera 5 PV. Não cura dano de ácido nem de fogo.'],
      ['Intolerância a Luz', 'Ofuscado sob a luz do sol ou similar, e sem poder usar a Regeneração Vegetal.'],
    ],
  },
  {
    id: 'gnoll', nome: 'Gnoll', pagina: 115, mods: { con: 2, sab: 1, int: -1 },
    beneficios: [
      FARO,
      arma('mordida', '1d6, perfuração', 'Mordida'),
      ['Oportunista', '+2 no dano contra quem sofreu dano de outra criatura desde o seu último turno.'],
      ['Rendição', 'Quando um inimigo se rende, ganha 1d4 PM temporários cumulativos. Com um quarto dos PV ou menos, fica alquebrado se continuar lutando.'],
    ],
  },
  GOLEM_DESPERTO,
  {
    id: 'harpia', nome: 'Harpia', pagina: 201, mods: { des: 2, car: 1, int: -1 },
    beneficios: [
      ['Asas de Abutre', 'Tem asas no lugar de braços e mãos. Paira a 1,5 m do chão com 12 m de deslocamento, ignora terreno difícil e não sofre dano de queda se estiver consciente. Sem armadura pesada, 1 PM por rodada para voar 12 m.'],
      ['Cria de Masmorra', 'Monstro com visão no escuro e +2 em Intimidação e Sobrevivência.'],
      ['Grito Aterrorizante', 'Ação padrão e 1 PM: criaturas em alcance curto ficam abaladas (Vontade CD Car evita).'],
      ['Pés Rapinantes', `Os pés servem de mãos ou de armas. ${garras('', 'nos pés')[1]}`],
    ],
  },
  {
    id: 'hobgoblin', nome: 'Hobgoblin', pagina: 84, mods: { con: 2, des: 1, car: -1 },
    beneficios: [
      ['Arte da Guerra', 'Treinado em Guerra e proficiente em armas marciais. Se receber a proficiência de novo, +2 no dano com elas.'],
      ['Metalurgia Hobgoblin', '+2 em Ofício (armeiro). Treinado nele, fabrica armas e armaduras superiores com uma melhoria. Se já souber por outra habilidade, as melhorias custam 1/4 do preço em vez de 1/3.'],
      ['Táticas de Guerrilha', 'Visão no escuro e +2 em Furtividade.'],
    ],
  },
  {
    id: 'kallyanach', nome: 'Kallyanach', pagina: 151,
    beneficios: [
      ['Herança Dracônica', 'Monstro com redução 5 contra o tipo de dano escolhido.'],
      ['Bênção de Kallyadranoch', 'Duas bênçãos. Uma vez por patamar, pode escolher outra no lugar de um poder de classe.'],
    ],
    grupos: [
      {
        id: 'atributos', nome: 'Modificadores', quantos: 1,
        opcoes: [
          { id: 'um', nome: '+2 em um atributo', livres: { quantos: 1, valor: 2 } },
          { id: 'dois', nome: '+1 em dois atributos', livres: { quantos: 2, valor: 1 } },
        ],
      },
      {
        id: 'heranca', nome: 'Herança Dracônica', quantos: 1,
        opcoes: [
          { id: 'acido', nome: 'Ácido' }, { id: 'eletricidade', nome: 'Eletricidade' }, { id: 'fogo', nome: 'Fogo' },
          { id: 'frio', nome: 'Frio' }, { id: 'luz', nome: 'Luz' }, { id: 'trevas', nome: 'Trevas' },
        ],
      },
      {
        id: 'bencaos', nome: 'Bênçãos', quantos: 2,
        opcoes: [
          { id: 'armamento', nome: 'Armamento Kallyanach', beneficios: [['Armamento Kallyanach', arma('', '1d6; cauda de impacto, ou chifres ou mordida de perfuração')[1]]] },
          { id: 'asas', nome: 'Asas Dracônicas', beneficios: [['Asas Dracônicas', '1 PM por rodada para voar 9 m. Voando assim, fica vulnerável.']] },
          { id: 'escamas', nome: 'Escamas Elementais', beneficios: [['Escamas Elementais', '+2 na Defesa, e a redução da Herança Dracônica sobe para 10.']] },
          { id: 'pratica', nome: 'Prática Arcana', beneficios: [['Prática Arcana', `Lança uma magia arcana de 1º círculo que cause o dano da sua herança (Inteligência). ${REPETIDA} Pode ser escolhida de novo para outra magia.`]] },
          { id: 'sentidos', nome: 'Sentidos Dracônicos', beneficios: [['Sentidos Dracônicos', 'Faro e visão no escuro.']] },
          { id: 'sopro', nome: 'Sopro de Dragão', beneficios: [['Sopro de Dragão', 'Ação padrão e 1 PM: cone de 6 m com 1d12 do dano da sua herança (Reflexos CD Con reduz à metade). A cada quatro níveis depois do 1º, pode gastar +1 PM por +1d12.']] },
        ],
      },
    ],
  },
  {
    id: 'kaijin', nome: 'Kaijin', pagina: 157, mods: { for: 2, con: 1, car: -2 },
    beneficios: [
      ['Couraça Rubra', 'Redução de dano 2. Conta como poder da Tormenta, menos para a perda de Carisma.'],
      ['Cria da Tormenta', `${CRIA_TORMENTA} Efeitos da Tormenta que não afetam lefou também não o afetam.`],
      ['Disforme', `Só empunha e veste itens mágicos ou adaptados para você (1 dia e mais 50% do preço). Os itens iniciais e os da origem já vêm adaptados. Conta como poder da Tormenta, menos para a perda de Carisma.`],
      ['Terror Vivo', 'Pode usar Força em Intimidação. Recebe um poder da Tormenta à escolha, que não conta para a perda de Carisma.'],
    ],
  },
  {
    id: 'kappa', nome: 'Kappa', pagina: 158, mods: { des: 2, con: 1, car: -1 },
    beneficios: [
      ['Alma da Água', 'Espírito com natação igual ao deslocamento em terra.'],
      ['Carapaça Kappa', 'Não pode ser flanqueado, e tem cobertura leve caído ou submerso. Sem armadura pesada, soma a Constituição na Defesa (até o seu nível); se já somava, +2 na Defesa.'],
      ['Cura das Águas', `Lança Curar Ferimentos (Sabedoria), menos com a água da cabeça derramada. ${REPETIDA}`],
      ['Tigela D’água', 'Falhar por 5 ou mais ao resistir a agarrar, derrubar ou empurrar derrama a água da cabeça: fica enjoado até encher de novo (fonte de água e ação padrão).'],
    ],
  },
  {
    id: 'kobolds', nome: 'Kobolds', pagina: 183, mods: { des: 2, for: -1 },
    beneficios: [
      ['Ajuntamento Escamoso', 'O bando conta como uma criatura Média com dois braços, mas passa por espaços como Pequeno. Rola dois dados e usa o melhor ao resistir a efeito de alvo único sem dano. Vulnerável a dano de área.'],
      ['Praga Monstruosa', 'Monstro com visão no escuro e +2 em Sobrevivência.'],
      ['Sensibilidade a Luz', 'Ofuscado sob a luz do sol ou similar.'],
      ['Talentos do Bando', 'Dois talentos. Uma vez por patamar, pode escolher outro no lugar de um poder de classe.'],
    ],
    grupos: [
      {
        id: 'talentos', nome: 'Talentos do Bando', quantos: 2,
        opcoes: [
          { id: 'amontoados', nome: 'Amontoados', beneficios: [['Amontoados', 'Conta como Grande no espaço ocupado e nas manobras. O bando se arruma em quatro cubos de 1,5 m ligados, e muda de forma ao se deslocar.']] },
          { id: 'armadilha', nome: 'Armadilha Terrível', beneficios: [['Armadilha Terrível', 'Armadilha portátil com uma magia de 1º círculo ofensiva à escolha. Segue as regras de engenhocas, com Sobrevivência e Sabedoria. Pode ser escolhida de novo para outra magia.']] },
          { id: 'diferentao', nome: 'Diferentão', beneficios: [['Diferentão', 'Um poder de outra classe cujos requisitos vocês cumpram, com nível de personagem −4.']] },
          { id: 'ex-familiar', nome: 'Ex-Familiar', beneficios: [['Ex-Familiar', '+2 PM e os benefícios de um familiar básico de arcanista (usa Carisma se não tiver atributo-chave).']] },
          { id: 'ousado', nome: 'O Ousado', beneficios: [['O Ousado', 'Uma vez por cena, ação de movimento e 1 PM: um kobold age sozinho até o fim da cena (9 m, 1 PV, 2d4 de corte em alguém adjacente; o dado sobe um passo por patamar).']] },
          { id: 'organizadinhos', nome: 'Organizadinhos', beneficios: [['Organizadinhos', 'Pode usar Destreza no limite de carga, e um item vestido a mais.']] },
          { id: 'os-do-fundo', nome: 'Os do Fundo (pede Organizadinhos)', beneficios: [['Os do Fundo', 'Um terceiro braço para segurar um objeto. Com arma leve nele, uma vez por rodada, 1 PM dá um ataque extra com ela.']] },
          { id: 'oportunistas', nome: 'Pestes Oportunistas', beneficios: [['Pestes Oportunistas', 'Uma vez por rodada, +1d6 de dano em quem já sofreu dano nela. O dado sobe um passo por patamar.']] },
          { id: 'explosivos', nome: 'Somos Explosivos', beneficios: [['Somos Explosivos', 'Ação completa, 1 PM e PV até o seu nível: explosão de 3 m em alcance curto, 1d6 de impacto por PV gasto (Reflexos CD Des reduz à metade). Cada dado no valor máximo soma +1d6.']] },
          { id: 'enxame', nome: 'Tática de Enxame (pede Amontoados)', beneficios: [['Tática de Enxame', '2 PM, sustentada: ocupa o espaço de inimigos, fica imune a manobras e sofre metade do dano de armas. Não faz ações que pedem concentração, e atrapalha quem lança magias ali dentro.']] },
        ],
      },
    ],
  },
  {
    id: 'mashin', nome: 'Mashin', pagina: 160, mods: { for: 1, car: -1 }, livres: { quantos: 2, valor: 1 },
    beneficios: [
      ['Chassi Mashin', `Golem tamuraniano, sempre Médio. Treinado em duas perícias à escolha; pode trocar uma delas por uma maravilha mecânica (p. 160). ${ACOPLADA}`],
      CRIATURA_ARTIFICIAL,
      PROPOSITO,
      ['Maravilha Mecânica', 'Uma vez por patamar, pode escolher uma maravilha no lugar de um poder de classe.'],
    ],
    grupos: [FONTES],
  },
  {
    id: 'meio-orc', nome: 'Meio-orc', pagina: 31, mods: { for: 2 }, livres: { quantos: 1, valor: 1, exceto: ['for', 'car'] },
    beneficios: [
      ['Adaptável', '+2 em Intimidação e treinado em uma perícia à escolha.'],
      ['Criatura das Profundezas', 'Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo.'],
      ['Sangue Orc', '+1 no dano corpo a corpo e de arremesso. Conta como orc para efeitos de raça.'],
    ],
  },
  {
    id: 'minauro', nome: 'Minauro', pagina: 175, mods: { for: 1 }, livres: { quantos: 2, valor: 1 },
    beneficios: [FARO, ['Mente Aberta', '+2 em Diplomacia e Investigação.'], ['Plurivalente', 'Um poder geral à escolha.']],
  },
  {
    id: 'moreau', nome: 'Moreau', pagina: 303, livres: { quantos: 2, valor: 1 },
    beneficios: [['Herança', 'O animal define as outras habilidades. Também conta como humano.']],
    grupos: [{ id: 'heranca', nome: 'Herança', quantos: 1, opcoes: HERANCAS }],
  },
  {
    id: 'nagah', nome: 'Nagah', pagina: 333,
    beneficios: [
      arma('cauda', '1d6, impacto', 'Cauda'),
      ['Inocência Dissimulada', '+2 em Enganação. 2 PM para usar Enganação no lugar de uma perícia de Inteligência, Sabedoria ou Carisma.'],
      ['Presentes de Sszzaas', 'Visão na penumbra, +1 na Defesa e resistência a veneno +5.'],
      ['Fraquezas Ofídicas', '1 ponto de dano a mais por dado de frio e −5 para resistir a Músicas de bardo.'],
    ],
    grupos: [
      {
        id: 'sexo', nome: 'Sexo', quantos: 1,
        opcoes: [
          { id: 'femea', nome: 'Fêmea', mods: { int: 1, sab: 1, car: 1 } },
          { id: 'macho', nome: 'Macho', mods: { for: 1, des: 1, con: 1 } },
        ],
      },
    ],
  },
  {
    id: 'nezumi', nome: 'Nezumi', pagina: 162, mods: { con: 2, des: 1, int: -1 },
    beneficios: [
      ['Empunhadura Poderosa', `${EMPUNHADURA} Se receber de novo, cai para 0.`],
      ['Pequeno, Mas Não Metade', 'Tamanho Pequeno com deslocamento de 9 m. +2 em Intimidação e resistência a medo +5 contra criaturas maiores.'],
      ['Roedor', `${arma('mordida', '1d6, corte')[1]} No crítico dela, a armadura da vítima fica avariada; sem armadura, o multiplicador sobe em 1.`],
      ['Sentidos Murídeos', 'Faro e visão na penumbra.'],
    ],
  },
  {
    id: 'ogro', nome: 'Ogro', pagina: 40, mods: { for: 3, con: 2, int: -1, car: -1 },
    beneficios: [
      ['Quanto Maior o Tamanho…', 'Humanoide gigante de tamanho Grande, com visão na penumbra.'],
      ['…Maior a Porrada!', 'Ao acertar um ataque corpo a corpo, 1 PM causa +1d8 de dano do mesmo tipo.'],
      ['Camada de Ingenuidade', '−5 em Intuição e Vontade.'],
    ],
  },
  {
    id: 'orc', nome: 'Orc', pagina: 33, mods: { for: 2, con: 1, int: -1 },
    beneficios: [
      ['Feroz', '+2 no dano corpo a corpo e de arremesso. Depois de sofrer dano de um inimigo, +4 até o fim do seu próximo turno.'],
      ['Habitante das Cavernas', 'Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo. Ofuscado sob a luz do sol ou similar.'],
      ['Vigor Brutal', '+2 em Fortitude, e soma a Força no total de PV.'],
    ],
  },
  {
    id: 'pteros', nome: 'Pteros', pagina: 267, mods: { sab: 2, des: 1, int: -1 },
    beneficios: [
      ['Ligação Natural', 'Vínculo mental com uma criatura inteligente: conversam em alcance longo e sempre sabem onde o outro está. Pode trocar a criatura no início de cada aventura.'],
      ['Mãos Rudimentares', MAOS_ADAPTADAS],
      garras('Pés Rapinantes', 'nos pés'),
      ['Senhor dos Céus', 'Paira a 1,5 m do chão com 9 m de deslocamento, ignora terreno difícil e não sofre dano de queda se estiver consciente. Sem armadura pesada, 1 PM por rodada para voar 12 m. De asas abertas, ocupa o espaço de um tamanho maior.'],
      ['Sentidos Rapinantes', 'Visão na penumbra e +2 em Percepção e Sobrevivência.'],
    ],
  },
  {
    id: 'soterrado', nome: 'Soterrado', pagina: 354, mods: { con: -1 }, livres: { quantos: 3, valor: 1, exceto: ['con'] },
    beneficios: [
      ['Abraço Gélido', '+2 para agarrar. Ataques desarmados e com armas naturais causam +2 de dano de frio.'],
      ['Esquife de Gelo', 'Redução 5 contra corte e perfuração e 10 contra frio. 1 ponto de dano a mais por dado de fogo.'],
      ...OSTEON_NATUREZA,
    ],
  },
  {
    id: 'tabrachi', nome: 'Tabrachi', pagina: 37, mods: { con: 2, for: 1, car: -1 },
    beneficios: [
      ['Batráquio', 'Visão na penumbra e natação igual ao deslocamento em terra.'],
      ['Linguarudo', `${arma('língua', '1d4, impacto')[1]} Alcança 3 m e dá +2 para desarmar e derrubar.`],
      ['Saltador', '+10 em Atletismo para saltar.'],
    ],
  },
  {
    id: 'tengu', nome: 'Tengu', pagina: 164, mods: { des: 2, int: 1 },
    beneficios: [
      ['Asas Desorientadoras', 'Sem estar voando, tem os benefícios de Finta Aprimorada. Se já tiver o poder, o bônus de Enganação para fintar vira +5.'],
      ['Caminhante do Céu', 'Paira a 1,5 m do chão com 9 m de deslocamento, ignora terreno difícil e não sofre dano de queda se estiver consciente. 1 PM por rodada para voar 12 m. De asas abertas, ocupa o espaço de um tamanho maior.'],
      ['Espírito Corvino', 'Espírito com visão no escuro e +2 em Percepção.'],
    ],
  },
  {
    id: 'trog-anao', nome: 'Trog anão', pagina: 39, mods: { con: 2, for: 1, des: -1, int: -1 },
    beneficios: [...TROG_COMUM, ['Quase Anão', 'Monstro com visão no escuro e +1 PV por nível. Deslocamento de 6 m, que armadura e carga não reduzem.']],
  },
  {
    id: 'velocis', nome: 'Velocis', pagina: 268, mods: { des: 2, sab: 1, int: -1 },
    beneficios: [
      ['Através de Espinheiros', 'Redução 2 contra corte e perfuração. Terreno difícil natural não o atrasa.'],
      ['Sentidos Selvagens', 'Faro, visão na penumbra e +2 em Sobrevivência.'],
      ['Velocista da Planície', 'Deslocamento de 12 m. Pode usar Destreza em Atletismo, e rola dois dados e usa o melhor para correr ou saltar.'],
    ],
  },
  {
    id: 'voracis', nome: 'Voracis', pagina: 270, mods: { des: 2, con: 1, int: -1 },
    beneficios: [
      garras('Garras', 'nas mãos'),
      ['Rainha da Selva', 'Escalada de 9 m, +2 em Atletismo e +1 PV por nível ao descansar.'],
      ['Sentidos Selvagens', 'Faro, visão na penumbra e +2 em Sobrevivência.'],
    ],
  },
  {
    id: 'yidishan', nome: 'Yidishan', pagina: 300, mods: { car: -2 }, livres: { quantos: 3, valor: 1, exceto: ['car'] },
    beneficios: [
      ['Híbrido Mecânico', 'Construto com visão no escuro e imunidade a cansaço, efeitos metabólicos e veneno. Não respira, não come e não dorme. Alimentação não faz efeito, e cura mundana vale metade. Precisa ficar 8 horas inerte por dia para recuperar PV e PM.'],
      ['Natureza Orgânica', 'Treinado em uma perícia ou um poder geral à escolha. Ou então era de outra raça humanoide: ganha uma habilidade dela, e o tamanho, se não for Médio.'],
      ['Peças Metálicas', '+2 na Defesa e penalidade de armadura −2.'],
    ],
  },
]

// Bestiário de Arton -----------------------------------------------------------------------------------------
// A Tabela A-1 (p. 183) diverge da descrição em duas raças. Decisão do mestre: manotauro com Sab −1 (tabela) e vampiro com +1 em dois atributos (descrição).

const BESTIARIO: Omit<Raca, 'livro'>[] = [
  {
    id: 'elfo-do-gelo', nome: 'Elfo-do-gelo', pagina: 62, mods: { sab: 2, des: 1, con: -1 },
    beneficios: [
      ['Graça de Beluhga', 'Deslocamento de 12 m, que terreno difícil natural não reduz.'],
      ['Herança Gélida', 'Redução de frio 10. Todo dano que causa ganha +1d4 de frio.'],
      ['Sentidos Glaciais', '+2 em Percepção e Sobrevivência, e visão na penumbra.'],
    ],
  },
  {
    id: 'lamia', nome: 'Lâmia', pagina: 101, mods: { car: 2, sab: 1, con: -1 },
    beneficios: [
      ['Corpo Felino', 'Tamanho Grande e deslocamento de 12 m, mas usa armas de criatura Média.'],
      ['Magia das Lâmias', `Lança as duas magias escolhidas (Carisma). ${REPETIDA}`],
      ['Natureza Predadora', 'Monstro, com +2 em Enganação e Furtividade e visão no escuro.'],
      ['Toque Psíquico', 'Arma natural (1d6, psíquico, crítico x2). Uma vez por rodada, ao agredir com outra arma, 1 PM dá um ataque extra com o toque, se tiver uma mão livre.'],
    ],
    grupos: [{ id: 'magias', nome: 'Magia das Lâmias', quantos: 2, opcoes: magias(['Compreensão', 'Criar Ilusão', 'Disfarce Ilusório', 'Visão Mística']) }],
  },
  {
    id: 'manotauro', nome: 'Manotauro', pagina: 113, mods: { for: 2, con: 1, int: -1, sab: -1 },
    beneficios: [
      arma('cascos', '1d8, impacto', 'Cascos'),
      arma('chifres', '1d8, perfuração', 'Chifres'),
      ['Corpulento', 'Tamanho Grande e deslocamento de 12 m, mas não aproveita montarias. Levando alguém nas costas, sofre −2 em testes e lança magias em condição ruim.'],
      MEDO_DE_ALTURA,
    ],
  },
  {
    id: 'salamandra', nome: 'Salamandra', pagina: 151, mods: { con: 2, des: 1, car: -1 },
    beneficios: [
      ['Calor Natural', '+2 em Ofício (ferreiro). 2 PM: seus ataques causam +1d6 de fogo até o fim da cena.'],
      arma('cauda', '1d6, perfuração', 'Cauda'),
      ['Cria das Chamas', 'Espírito com visão no escuro e redução de fogo 10.'],
      ['Fraqueza Glacial', '−5 em testes contra efeitos de frio e 1 ponto de dano a mais por dado de dano de frio.'],
    ],
  },
  {
    id: 'vampiro', nome: 'Vampiro', pagina: 162, mods: { car: 1, con: -1 }, livres: { quantos: 2, valor: 1, exceto: ['con'] },
    beneficios: [
      ['Bênçãos Vampíricas', 'Recebe uma, que você marca em Poderes, no tipo Raça. Pode pegar outras no lugar de poderes de classe.'],
      ['Resquícios da Outra Vida', 'Treinado em uma perícia ou um poder geral à escolha. Ou então era de outra raça, humanoide ou monstro: ganha uma habilidade dela, e o tamanho, se não for Médio.'],
      ['Natureza Não Viva', 'Morto-vivo com visão no escuro e imunidade a cansaço, efeitos metabólicos, trevas e veneno. Não respira, e dormir à noite não recupera PV nem PM. Cura mágica de luz causa dano em você, dano de trevas recupera PV, e itens de alimentação não fazem efeito.'],
      ['Chamado das Trevas', 'Repousa 8 horas dentro da terra, sempre em condição normal. Sem isso, −1 em perícias por bênção que tiver, até repousar.'],
      ['Sede de Sangue', 'Precisa de uma dose de sangue por semana, ou sofre os efeitos de fome. Cada bênção além da primeira encurta o prazo em um dia.'],
      ['Sensibilidade ao Sol', 'Sob luz solar direta, fica ofuscado e perde 1d6 PV por rodada para cada bênção que tiver.'],
    ],
  },
]

// Heróis de Arton, capítulo 1 -------------------------------------------------------------------------------

const LANCA_COMO_ARCANISTA = (nome: string) => `Lança ${nome} (Carisma), com os aprimoramentos que um arcanista do seu nível teria.`
const afinidade = (id: string, nome: string, texto: string): Opcao => ({
  id: `afinidade-${id}`, nome: `Afinidade Elemental (${nome})`, beneficios: [[`Afinidade Elemental (${nome})`, `${texto} Usa Carisma. Se aprender uma delas de novo, ela custa −1 PM.`]],
})
const presente = (nome: string, texto: string): Opcao => ({ id: idDe(nome), nome, beneficios: [[nome, texto]] })

const HEROIS: Omit<Raca, 'livro'>[] = [
  {
    id: 'duende', nome: 'Duende', pagina: 8, livres: { quantos: 2, valor: 1 },
    beneficios: [
      ['Espírito', 'Criatura do tipo espírito. Nenhum duende é igual a outro: natureza, tamanho, dons e presentes são à sua escolha.'],
      ['Presentes de Magia e de Caos', 'Três presentes, com CD de Carisma. Uma vez por patamar, pode pegar outro no lugar de um poder de classe: marque aqui mesmo.'],
      ['Aversão a Ferro', '1 ponto de dano a mais por dado contra armas de ferro ou aço, e 1d6 de dano por rodada empunhando ou vestindo esses metais.'],
      ['Aversão a Sinos', 'Ouvir um sino deixa você alquebrado e esmorecido pela cena. Em lugar com templos, um 1 em 1d6 no começo da cena faz um tocar.'],
      ['Tabu', 'Uma proibição criada com o mestre, que dá −5 em uma perícia. Quebrá-la deixa você fatigado por um dia, exausto no segundo e morto no terceiro.'],
    ],
    grupos: [
      {
        id: 'natureza', nome: 'Natureza', quantos: 1,
        opcoes: [
          ...ATRIBUTOS.map((a): Opcao => ({ id: `animal-${a.id}`, nome: `Animal (+1 em ${a.nome})`, mods: { [a.id]: 1 } })),
          {
            id: 'vegetal', nome: 'Vegetal',
            beneficios: [
              ['Natureza Vegetal', 'Imune a atordoamento e metamorfose, mas sofre o que afeta plantas monstruosas (sempre com direito a Fortitude).'],
              ['Florescer Feérico', 'Uma vez por rodada, gasta PM até a Constituição: cada PM cura 2d8 em você no começo do próximo turno.'],
            ],
          },
          { id: 'mineral', nome: 'Mineral', beneficios: [['Natureza Mineral', 'Imune a efeitos metabólicos e redução 5 contra corte, fogo e perfuração. Itens de alimentação não fazem efeito.']] },
        ],
      },
      {
        id: 'tamanho', nome: 'Tamanho', quantos: 1,
        opcoes: [
          { id: 'minusculo', nome: 'Minúsculo (For −1)', mods: { for: -1 }, beneficios: [['Tamanho Minúsculo', '+5 em Furtividade, −5 em manobras, deslocamento de 6 m e armas reduzidas.']] },
          { id: 'pequeno', nome: 'Pequeno', beneficios: [['Tamanho Pequeno', '+2 em Furtividade, −2 em manobras e deslocamento de 6 m.']] },
          { id: 'medio', nome: 'Médio', beneficios: [['Tamanho Médio', 'Deslocamento de 9 m.']] },
          { id: 'grande', nome: 'Grande (Des −1)', mods: { des: -1 }, beneficios: [['Tamanho Grande', '−2 em Furtividade, +2 em manobras, deslocamento de 9 m e armas aumentadas.']] },
        ],
      },
      {
        id: 'presentes', nome: 'Presentes', quantos: 3, ate: 7,
        opcoes: [
          afinidade('agua', 'água', 'Nada com o seu deslocamento e lança Criar Elementos (só água) e Névoa.'),
          afinidade('fogo', 'fogo', 'Redução de fogo 5 e lança Criar Elementos (só fogo) e Explosão de Chamas.'),
          afinidade('vegetacao', 'vegetação', 'Terreno difícil natural não atrapalha, e lança Armamento da Natureza e Controlar Plantas.'),
          presente('Encantar Objetos', 'Ação de movimento e 3 PM: um item tocado ganha um encanto sem pré-requisitos até o fim da cena, um item por vez.'),
          presente('Enfeitiçar', LANCA_COMO_ARCANISTA('Enfeitiçar')),
          presente('Invisibilidade', LANCA_COMO_ARCANISTA('Invisibilidade')),
          presente('Língua da Natureza', '+2 em Adestramento e Sobrevivência, e conversa com animais e plantas.'),
          presente('Maldição', 'Ação padrão e 3 PM: quem falhar na resistência, em alcance curto, fica amaldiçoado até você cancelar. Uma maldição por vez; o efeito (lista na p. 10) e a resistência se escolhem agora.'),
          presente('Mais Lá do que Aqui', 'Ação padrão e 2 PM: some quase inteiro pela cena, com camuflagem leve e +5 em Furtividade.'),
          presente('Metamorfose Animal', 'Ação completa e 3 PM: assume uma das formas selvagens do druida, sempre a mesma e na versão básica. Ainda fala e lança magias.'),
          presente('Sonhos Proféticos', 'Uma vez por cena, 3 PM: role 1d20 e use esse resultado no lugar do dado de alguém em alcance curto até o fim da cena.'),
          presente('Velocidade do Pensamento', 'No primeiro turno da cena, 2 PM por uma ação padrão a mais, mas perde o turno da segunda rodada.'),
          presente('Visão Feérica', 'Visão na penumbra, e sempre sob Visão Mística que enxerga o invisível.'),
          presente('Voo', 'Flutua a 1,5 m do chão com +3 m de deslocamento. 1 PM por rodada para voar, com +6 m.'),
        ],
      },
      { id: 'tabu', nome: 'O tabu dá −5 em', quantos: 1, opcoes: (['Diplomacia', 'Iniciativa', 'Luta', 'Percepção'] as const).map((nome) => ({ id: `tabu-${idDe(nome)}`, nome })) },
      { id: 'sonhos', nome: 'Regra opcional (p. 9)', quantos: 1, opcional: true, opcoes: [{ id: 'sonhos-malucos', nome: 'Sorteei tudo nos dados: +2 PM' }] },
    ],
  },
  {
    id: 'eiradaan', nome: 'Eiradaan', pagina: 12, mods: { sab: 2, car: 1, for: -1 },
    beneficios: [
      ['Essência Feérica', 'Espírito com visão na penumbra, que conversa com animais à vontade.'],
      ['Magia Instintiva', 'Pode usar Sabedoria nas magias arcanas e em Misticismo. Cada magia tem 1 PM a mais só para aprimoramentos.'],
      ['Sentidos Místicos', 'Sempre sob o efeito básico de Visão Mística.'],
      ['Canção da Melancolia', 'Em Vontade contra efeitos mentais, rola dois dados e fica com o pior.'],
    ],
  },
  {
    id: 'galokk', nome: 'Galokk', pagina: 13, mods: { for: 1, con: 1, car: -1 }, livres: { quantos: 1, valor: 1 },
    beneficios: [
      ['Força dos Titãs', '1 PM ao acertar corpo a corpo ou com arremesso: cada dado de dano da arma no valor máximo rende outro dado, até a sua Força.'],
      ['Meio-Gigante', 'Humanoide (gigante) de tamanho Grande. Pode usar Força em Intimidação.'],
      ['Infância entre os Pequenos', 'Treinado em uma perícia à escolha: marque em Outras perícias.'],
    ],
  },
  {
    id: 'meio-elfo', nome: 'Meio-elfo', pagina: 14, mods: { int: 1 }, livres: { quantos: 2, valor: 1, exceto: ['con'] },
    beneficios: [
      ['Ambição Herdada', 'Um poder geral ou o poder único de uma origem, à escolha.'],
      ['Entre Dois Mundos', '+1 nas perícias de Carisma.'],
      ['Sangue Élfico', 'Visão na penumbra e +1 PM a cada nível ímpar. Conta como elfo para o que depende de raça.'],
    ],
  },
  {
    id: 'satiro', nome: 'Sátiro', pagina: 15, mods: { car: 2, des: 1, sab: -1 },
    beneficios: [
      ['Festeiro Feérico', 'Espírito com visão na penumbra e +2 em Atuação e Fortitude.'],
      ['Instrumentista Mágico', 'Com um instrumento musical nas mãos, lança Amedrontar, Enfeitiçar, Hipnotismo e Sono (Carisma). Se aprender uma delas de novo, ela custa −1 PM.'],
      arma('marrada', '1d6, impacto', 'Marrada'),
      ['Pernas Caprinas', 'Deslocamento de 12 m, e pode usar Destreza em Atletismo.'],
    ],
  },
]

export const RACAS: Raca[] = [
  ...BASE.map((r): Raca => ({ ...r, livro: 'Livro base' })),
  ...AMEACAS.map((r): Raca => ({ ...r, livro: 'Ameaças de Arton' })),
  ...HEROIS.map((r): Raca => ({ ...r, livro: 'Heróis de Arton' })),
  ...BESTIARIO.map((r): Raca => ({ ...r, livro: 'Bestiário de Arton' })),
]

export const racaDe = (id: string | undefined): Raca | undefined => RACAS.find((r) => r.id === id)

// Cálculo ---------------------------------------------------------------------------------------------------

/** Opções marcadas em todos os grupos da raça. */
export function opcoesMarcadas(raca: Raca, e: RacaEscolhida): Opcao[] {
  return (raca.grupos ?? []).flatMap((g) => g.opcoes.filter((o) => e.opcoes?.[g.id]?.includes(o.id)))
}

/** Bônus à escolha em vigor: o da raça ou o que uma opção marcada traz. */
export function livresDe(raca: Raca, e: RacaEscolhida): Livres | undefined {
  return raca.livres ?? opcoesMarcadas(raca, e).find((o) => o.livres)?.livres
}

/** Modificadores que não se escolhem: os da raça e os das opções marcadas, antes de Raças Abertas. */
export function modsFixos(raca: Raca, e: RacaEscolhida): Mods {
  const total: Mods = {}
  for (const m of [raca.mods, ...opcoesMarcadas(raca, e).map((o) => o.mods)])
    for (const a of ATRIBUTOS) if (m?.[a.id]) total[a.id] = (total[a.id] ?? 0) + m[a.id]!
  return total
}

/** Soma dos modificadores da raça, das opções marcadas e dos bônus distribuídos. */
export function modificadores(raca: Raca, e: RacaEscolhida): Mods {
  const total: Mods = {}
  const somar = (id: AtributoId, n: number) => (total[id] = (total[id] ?? 0) + n)
  for (const [a, n] of Object.entries(modsFixos(raca, e))) somar(e.abertos?.[a as AtributoId] ?? (a as AtributoId), n)
  const livres = livresDe(raca, e)
  if (livres) for (const id of e.livres ?? []) somar(id, livres.valor)
  return total
}

export function beneficiosDe(raca: Raca, e: RacaEscolhida): Beneficio[] {
  const opcoes = opcoesMarcadas(raca, e)
  const trocados = opcoes.flatMap((o) => o.troca ?? [])
  return [...raca.beneficios, ...opcoes.flatMap((o) => o.beneficios ?? [])].filter(([nome]) => !trocados.includes(nome))
}

/** O que ainda falta escolher, em português; nulo = está completo. */
export function faltaNaRaca(raca: Raca, e: RacaEscolhida): string | null {
  for (const g of raca.grupos ?? []) {
    const n = e.opcoes?.[g.id]?.length ?? 0
    if (n < g.quantos && !g.opcional) return `${raca.nome}: escolha ${g.quantos === 1 ? 'uma opção' : `${g.quantos} opções`} em ${g.nome}.`
  }
  const livres = livresDe(raca, e)
  if (livres && (e.livres?.length ?? 0) < livres.quantos) return `${raca.nome}: escolha onde colocar +${livres.valor} (${e.livres?.length ?? 0} de ${livres.quantos}).`
  return null
}

export const sinalizado = (n: number) => (n > 0 ? `+${n}` : `−${-n}`)

/** "Con +2, Sab +1, Des −1". */
export function modsTexto(mods: Mods | undefined): string {
  return ATRIBUTOS.filter((a) => mods?.[a.id])
    .sort((a, b) => mods![b.id]! - mods![a.id]!)
    .map((a) => `${a.sigla[0]}${a.sigla.slice(1).toLowerCase()} ${sinalizado(mods![a.id]!)}`)
    .join(', ')
}

/** Resumo dos modificadores para a lista de raças, antes de qualquer escolha. */
export function resumoMods(raca: Raca): string {
  const l = raca.livres
  const fixos = [l && `+${l.valor} em ${l.quantos === 1 ? 'um atributo' : `${l.quantos} atributos`}`, modsTexto(raca.mods)].filter(Boolean)
  const opcoes = (raca.grupos ?? []).flatMap((g) => g.opcoes.filter((o) => o.mods || o.livres))
  // Duas opções cabem na linha (ex.: aggelus ou sulfure); mais que isso, só o aviso.
  if (opcoes.length === 2) fixos.push(opcoes.map((o) => (o.mods ? modsTexto(o.mods) : o.nome)).join(' ou '))
  else if (opcoes.length > 0) fixos.push('mais conforme a escolha')
  return fixos.join(', ')
}

// Atributos (livro base, p. 17) -------------------------------------------------------------------------------

/** Pontos para distribuir: o padrão e os de Pontos Variados (Heróis de Arton, p. 281). */
export const PONTOS = [
  { valor: 5, nome: '5, para histórias pé no chão' },
  { valor: 10, nome: '10, o padrão' },
  { valor: 15, nome: '15, para histórias épicas' },
]
export const CUSTO: Record<number, number> = { [-1]: -1, 0: 0, 1: 1, 2: 2, 3: 4, 4: 7 }

/** Converte uma soma (4d6 sem o menor, na regra padrão) no valor do atributo. */
export const valorDaRolagem = (soma: number) => (soma >= 18 ? 4 : Math.max(-2, Math.floor((soma - 10) / 2)))

/** No método Nimb a tabela vai mais longe para os dois lados. */
export const valorDeNimb = (dado: number) => (dado === 20 ? 5 : dado <= 3 ? -3 : valorDaRolagem(dado))

export const VALORES_DE_KHALMYR = [3, 3, 2, 1, 0, -1]
