import type { Livro } from './livros'
import type { AtributoId, PericiaId } from './sheet'

/**
 * Classes de Tormenta20 para a criação de personagem: PV, PM, perícias e habilidades por nível.
 * Os textos são resumos próprios (o site é aberto a quem tem o link): não cole aqui o texto dos livros.
 * As fichas guardam os `id` de classes, grupos e opções; mudar um deles perde a escolha de quem já foi criado.
 */

/** Perícia de um treinamento. "oficio" pede o tipo; "oficio:alquimista" já vem com ele. */
export type Treino = PericiaId | 'oficio' | `oficio:${string}`

export type HabClasse = { nivel: number; nome: string; texto: string; livro: Livro; pagina: number }

type OpcaoClasse = {
  id: string
  nome: string
  texto: string
  livro: Livro
  pagina: number
  /** Atributo somado ao PM total (caminhos do arcanista). */
  pmAtributo?: AtributoId
  /** Atributo somado aos PV iniciais (linhagem dracônica). */
  pvAtributo?: AtributoId
  treinos?: Treino[]
}

/** Escolha do 1º nível. `se`: só aparece com essa opção marcada em outro grupo. */
export type GrupoClasse = { id: string; nome: string; se?: string; opcoes: OpcaoClasse[] }

export type Proficiencia = 'marciais' | 'pesadas' | 'escudos'

export type Classe = {
  id: string
  nome: string
  livro: Livro
  pagina: number
  /** Classe variante: conta como a classe básica com este id. */
  varianteDe?: string
  /** PV do 1º nível e PV de cada nível seguinte (os dois mais Constituição). */
  pv: [inicial: number, porNivel: number]
  pm: number
  /** Atributo somado uma vez ao PM total. */
  pmAtributo?: AtributoId
  /** Treinadas de saída; uma lista dentro da lista é "uma ou outra". */
  fixas: (Treino | PericiaId[])[]
  quantas: number
  lista: (PericiaId | 'oficio')[]
  proficiencias: Proficiencia[]
  /** Níveis em que ganha cada círculo de magia (1º, 2º…). */
  circulos?: number[]
  /** Poderes concedidos que a devoção da classe dá (o normal é 1). */
  concedidos?: number
  /** Não recebe um poder de classe por nível (vassalo). */
  semPoderes?: boolean
  habilidades: HabClasse[]
  grupos?: GrupoClasse[]
}

const CIRCULOS_CHEIOS = [1, 5, 9, 13, 17]
const CIRCULOS_MEIOS = [1, 6, 10, 14]

/** Habilidade: [nível, nome, texto, página (se não for a da classe)]. */
type H = [nivel: number, nome: string, texto: string, pagina?: number]

const habs = (livro: Livro, pagina: number, lista: H[]): HabClasse[] => lista.map(([nivel, nome, texto, p]) => ({ nivel, nome, texto, livro, pagina: p ?? pagina }))

type Dados = Omit<Classe, 'livro' | 'habilidades'> & { habilidades: H[] }

const LEVE = 'Não funciona de armadura pesada nem imóvel.'
const EVASAO = `Quando Reflexos reduziria o dano à metade, passar no teste evita o dano todo. ${LEVE}`
const EVASAO_APRIMORADA = `Como Evasão, e falhar em Reflexos ainda corta o dano pela metade. ${LEVE}`

const CHEIAS = (nome: string, atributo: string) =>
  `Lança magias ${nome} (${atributo}). Começa com três de 1º círculo e aprende uma por nível. Círculos novos nos níveis 5, 9, 13 e 17.`
const MEIAS = (nome: string, atributo: string) =>
  `Escolha três escolas de magia. Lança magias ${nome} delas (${atributo}). Começa com duas de 1º círculo e aprende uma a cada nível par. Círculos novos nos níveis 6, 10 e 14.`

// Livro base, capítulo 1 -------------------------------------------------------------------------------------

const BASE: Dados[] = [
  {
    id: 'arcanista', nome: 'Arcanista', pagina: 37, pv: [8, 2], pm: 6,
    fixas: ['misticismo', 'vontade'], quantas: 2,
    lista: ['conhecimento', 'diplomacia', 'enganacao', 'guerra', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'nobreza', 'oficio', 'percepcao'],
    proficiencias: [], circulos: CIRCULOS_CHEIOS,
    habilidades: [
      [1, 'Magias', 'Lança magias arcanas, com o atributo do seu caminho. Começa com três de 1º círculo e aprende uma por nível. Círculos novos nos níveis 5, 9, 13 e 17.'],
      [20, 'Alta Arcana', 'Suas magias arcanas custam metade dos PM.', 39],
    ],
    grupos: [
      {
        id: 'caminho', nome: 'Caminho do arcanista',
        opcoes: [
          { id: 'bruxo', nome: 'Bruxo', livro: 'Livro base', pagina: 37, pmAtributo: 'int', texto: 'Usa Inteligência. Precisa empunhar um foco (varinha, cajado, chapéu…) para lançar magias; sem ele, faz teste de Misticismo (CD 20 + PM da magia). Perder o foco o deixa atordoado por uma rodada.' },
          { id: 'feiticeiro', nome: 'Feiticeiro', livro: 'Livro base', pagina: 37, pmAtributo: 'car', texto: 'Usa Carisma e não depende de item nem de estudo. Tem uma linhagem, mas só aprende magia nova nos níveis ímpares.' },
          { id: 'mago', nome: 'Mago', livro: 'Livro base', pagina: 37, pmAtributo: 'int', texto: 'Usa Inteligência. Estuda o grimório por uma hora para memorizar metade das magias que conhece, e só lança as memorizadas. Tem uma magia a mais no começo e a cada círculo novo.' },
        ],
      },
      {
        id: 'linhagem', nome: 'Linhagem', se: 'feiticeiro',
        opcoes: [
          { id: 'draconica', nome: 'Dracônica', livro: 'Livro base', pagina: 39, pvAtributo: 'car', texto: 'Escolha ácido, eletricidade, fogo ou frio: redução 5 contra esse dano. Soma o Carisma nos PV iniciais.' },
          { id: 'feerica', nome: 'Feérica', livro: 'Livro base', pagina: 39, treinos: ['enganacao'], texto: 'Treinado em Enganação. Aprende uma magia (arcana ou divina) de encantamento ou ilusão de 1º círculo.' },
          { id: 'rubra', nome: 'Rubra', livro: 'Livro base', pagina: 39, texto: 'Recebe um poder da Tormenta. Pode perder outro atributo, em vez de Carisma, por causa desses poderes.' },
          { id: 'abencoada', nome: 'Abençoada', livro: 'Deuses de Arton', pagina: 33, texto: 'Escolha um deus maior. Aprende uma magia divina de 1º círculo e pode aprender outras como feiticeiro. No 2º nível, ganha um poder concedido desse deus, sem precisar ser devoto.' },
        ],
      },
    ],
  },
  {
    id: 'barbaro', nome: 'Bárbaro', pagina: 41, pv: [24, 6], pm: 3,
    fixas: ['fortitude', 'luta'], quantas: 4,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'iniciativa', 'intimidacao', 'oficio', 'percepcao', 'pontaria', 'sobrevivencia', 'vontade'],
    proficiencias: ['marciais', 'escudos'],
    habilidades: [
      [1, 'Fúria', '2 PM: +2 em ataques e no dano corpo a corpo, mas nada que peça calma (Furtividade, magias). A cada cinco níveis, +1 PM por mais +1. Acaba na rodada em que você não ataca nem é alvo de algo hostil.'],
      [3, 'Instinto Selvagem', '+1 em rolagens de dano, Percepção e Reflexos. Vira +2 no 9º nível e +3 no 15º.', 42],
      [5, 'Redução de Dano', 'Ignora 2 de todo dano que sofre. Aumenta 2 a cada três níveis, até 10 no 17º.', 42],
      [20, 'Fúria Titânica', 'O bônus da Fúria em ataque e dano dobra.', 42],
    ],
  },
  {
    id: 'bardo', nome: 'Bardo', pagina: 44, pv: [12, 3], pm: 4, pmAtributo: 'car',
    fixas: ['atuacao', 'reflexos'], quantas: 6,
    lista: ['acrobacia', 'cavalgar', 'conhecimento', 'diplomacia', 'enganacao', 'furtividade', 'iniciativa', 'intuicao', 'investigacao', 'jogatina', 'ladinagem', 'luta', 'misticismo', 'nobreza', 'percepcao', 'pontaria', 'vontade'],
    proficiencias: ['marciais'], circulos: CIRCULOS_MEIOS,
    habilidades: [
      [1, 'Inspiração', 'Ação padrão e 2 PM: você e os aliados em alcance curto ganham +1 em perícias até o fim da cena. A cada quatro níveis, +2 PM por mais +1.'],
      [1, 'Magias', `${MEIAS('arcanas', 'Carisma')} Armadura leve não atrapalha.`],
      [2, 'Eclético', '1 PM: faz um teste de perícia como se fosse treinado nela.', 45],
      [20, 'Artista Completo', 'Inspiração vira ação livre. Enquanto ela dura, suas habilidades de bardo custam metade dos PM.', 45],
    ],
  },
  {
    id: 'bucaneiro', nome: 'Bucaneiro', pagina: 47, pv: [16, 4], pm: 3,
    fixas: [['luta', 'pontaria'], 'reflexos'], quantas: 4,
    lista: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'fortitude', 'furtividade', 'iniciativa', 'intimidacao', 'jogatina', 'luta', 'oficio', 'percepcao', 'pilotagem', 'pontaria'],
    proficiencias: ['marciais'],
    habilidades: [
      [1, 'Audácia', '2 PM: soma o Carisma em um teste de perícia (menos ataque).'],
      [1, 'Insolência', `Soma o Carisma na Defesa, no máximo o seu nível. ${LEVE}`],
      [2, 'Evasão', EVASAO],
      [3, 'Esquiva Sagaz', `+1 na Defesa e em Reflexos, e mais 1 a cada quatro níveis. ${LEVE}`, 48],
      [5, 'Panache', 'Recupera 1 PM a cada acerto crítico em combate ou inimigo que derruba a 0 PV.', 48],
      [10, 'Evasão Aprimorada', EVASAO_APRIMORADA, 48],
      [20, 'Sorte de Nimb', '5 PM: rola um teste de novo. Um 11 ou mais na segunda rolagem conta como 20 natural.', 48],
    ],
  },
  {
    id: 'cacador', nome: 'Caçador', pagina: 50, pv: [16, 4], pm: 4,
    fixas: [['luta', 'pontaria'], 'sobrevivencia'], quantas: 6,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'cura', 'fortitude', 'furtividade', 'iniciativa', 'investigacao', 'luta', 'oficio', 'percepcao', 'pontaria', 'reflexos'],
    proficiencias: ['marciais', 'escudos'],
    habilidades: [
      [1, 'Marca da Presa', 'Ação de movimento e 1 PM: +1d4 de dano contra uma criatura em alcance curto até o fim da cena. A cada quatro níveis, +1 PM melhora o dado (1d8, 1d12, 2d8, 2d10).'],
      [1, 'Rastreador', '+2 em Sobrevivência. Rastreia andando no deslocamento normal, sem penalidade.'],
      [3, 'Explorador', 'Escolha um tipo de terreno: nele, soma a Sabedoria (no mínimo +1) na Defesa, Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. A cada quatro níveis, outro terreno ou +2 em um que já tem.', 51],
      [5, 'Caminho do Explorador', 'Nos seus terrenos de Explorador, terreno difícil não o atrasa e rastrear você fica 10 mais difícil.', 51],
      [20, 'Mestre Caçador', 'Marca da Presa vira ação livre. Com 5 PM, dá +2 na margem de ameaça contra o alvo; derrubá-lo a 0 PV devolve 5 PM.', 51],
    ],
  },
  {
    id: 'cavaleiro', nome: 'Cavaleiro', pagina: 53, pv: [20, 5], pm: 3,
    fixas: ['fortitude', 'luta'], quantas: 2,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'diplomacia', 'guerra', 'iniciativa', 'intimidacao', 'nobreza', 'percepcao', 'vontade'],
    proficiencias: ['marciais', 'pesadas', 'escudos'],
    habilidades: [
      [1, 'Código de Honra', 'Não ataca pelas costas (sem bônus de flanquear), nem quem está caído, desprevenido ou sem poder lutar. Quem quebra o código fica sem PM até o dia seguinte.'],
      [1, 'Baluarte', '1 PM ao ser atacado ou resistir: +2 na Defesa e em resistências até o seu próximo turno. A cada quatro níveis, +1 PM por mais +2. No 7º nível, +2 PM estende aos aliados adjacentes; no 15º, +5 PM, aos em alcance curto.'],
      [2, 'Duelo', '2 PM: +2 em ataque e dano contra um oponente em alcance curto até o fim da cena ou até atacar outro. A cada cinco níveis, +1 PM por mais +1.'],
      [5, 'Caminho do Cavaleiro', 'Escolha Bastião (redução de dano 5 de armadura pesada) ou Montaria (cavalo de guerra, parceiro veterano, com +5 em Adestramento e Cavalgar com ele).', 55],
      [11, 'Resoluto', '1 PM: refaz com +5 o teste contra uma condição que o afeta. Uma vez por efeito.', 55],
      [20, 'Bravura Final', 'Com 0 PV ou menos, 3 PM por rodada para seguir de pé e consciente.', 55],
    ],
  },
  {
    id: 'clerigo', nome: 'Clérigo', pagina: 57, pv: [16, 4], pm: 5, pmAtributo: 'sab',
    fixas: ['religiao', 'vontade'], quantas: 2,
    lista: ['conhecimento', 'cura', 'diplomacia', 'fortitude', 'iniciativa', 'intuicao', 'luta', 'misticismo', 'nobreza', 'oficio', 'percepcao'],
    proficiencias: ['pesadas', 'escudos'], circulos: CIRCULOS_CHEIOS, concedidos: 2,
    habilidades: [
      [1, 'Devoto Fiel', 'Devoto de um deus maior, com dois poderes concedidos em vez de um. Ou cultua o Panteão inteiro: sem poder concedido, e só não pode usar armas de corte e perfuração.'],
      [1, 'Magias', CHEIAS('divinas', 'Sabedoria')],
      [20, 'Mão da Divindade', 'Ação completa e 15 PM: lança três magias divinas quaisquer, mesmo sem conhecê-las, e depois fica atordoado por 1d4 rodadas.', 58],
    ],
  },
  {
    id: 'druida', nome: 'Druida', pagina: 61, pv: [16, 4], pm: 4, pmAtributo: 'sab',
    fixas: ['sobrevivencia', 'vontade'], quantas: 4,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'conhecimento', 'cura', 'fortitude', 'iniciativa', 'intuicao', 'luta', 'misticismo', 'oficio', 'percepcao', 'religiao'],
    proficiencias: ['escudos'], circulos: CIRCULOS_MEIOS, concedidos: 2,
    habilidades: [
      [1, 'Devoto Fiel', 'Devoto de Allihanna, Megalokk ou Oceano, com dois poderes concedidos em vez de um. (O Deuses de Arton, p. 24, traz druidas de outros deuses.)'],
      [1, 'Empatia Selvagem', 'Comunica-se com animais e usa Adestramento para mudar a atitude deles e persuadi-los.'],
      [1, 'Magias', MEIAS('divinas', 'Sabedoria')],
      [2, 'Caminho dos Ermos', 'Terreno difícil natural não o atrasa, e nele rastrear você fica 10 mais difícil.', 63],
      [20, 'Força da Natureza', 'Magias custam −2 PM e têm +2 na CD. Em terreno natural, −4 PM e +4.', 63],
    ],
  },
  {
    id: 'guerreiro', nome: 'Guerreiro', pagina: 65, pv: [20, 5], pm: 3,
    fixas: [['luta', 'pontaria'], 'fortitude'], quantas: 2,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'guerra', 'iniciativa', 'intimidacao', 'luta', 'oficio', 'percepcao', 'pontaria', 'reflexos'],
    proficiencias: ['marciais', 'pesadas', 'escudos'],
    habilidades: [
      [1, 'Ataque Especial', '1 PM por ataque: +4 no ataque ou no dano, ou dividido entre os dois. A cada quatro níveis, +1 PM por mais +4.'],
      [3, 'Durão', 'Ao sofrer dano, 3 PM para cortá-lo pela metade.', 66],
      [6, 'Ataque Extra', 'Ao agredir, 2 PM por um ataque a mais, uma vez por rodada.', 66],
      [20, 'Campeão', 'O dano de todos os seus ataques sobe um passo. Acertar com Ataque Especial ou Golpe Pessoal devolve metade dos PM gastos.', 66],
    ],
  },
  {
    id: 'inventor', nome: 'Inventor', pagina: 68, pv: [12, 3], pm: 4,
    fixas: ['oficio', 'vontade'], quantas: 4,
    lista: ['conhecimento', 'cura', 'diplomacia', 'fortitude', 'iniciativa', 'investigacao', 'luta', 'misticismo', 'oficio', 'pilotagem', 'percepcao', 'pontaria'],
    proficiencias: [],
    habilidades: [
      [1, 'Engenhosidade', '2 PM: soma a Inteligência em um teste de perícia (menos ataque).'],
      [1, 'Protótipo', 'Começa com um item superior ou dez itens alquímicos, até T$ 500 no total.'],
      [2, 'Fabricar Item Superior', 'Ganha um item superior de até T$ 2.000 e fabrica itens com uma melhoria. Nos níveis 5, 8 e 11, sobe para duas, três e quatro melhorias.'],
      [3, 'Comerciante', 'Vende itens 10% mais caro.', 70],
      [7, 'Encontrar Fraqueza', 'Ação de movimento e 2 PM: ignora a redução de dano de um objeto, ou +2 em ataques contra um construto ou inimigo de armadura, até o fim da cena.', 70],
      [9, 'Fabricar Item Mágico', 'Ganha um item mágico menor e passa a fabricar os dessa categoria. Médio no 13º nível e maior no 17º.', 70],
      [10, 'Olho do Dragão', 'Ação completa: descobre se um item é mágico, o que faz e como se usa.', 70],
      [20, 'Obra-Prima', 'Cria um item único, com regras combinadas com o mestre (referência: cinco melhorias e quatro encantos).', 70],
    ],
  },
  {
    id: 'ladino', nome: 'Ladino', pagina: 73, pv: [12, 3], pm: 4,
    fixas: ['ladinagem', 'reflexos'], quantas: 8,
    lista: ['acrobacia', 'atletismo', 'atuacao', 'cavalgar', 'conhecimento', 'diplomacia', 'enganacao', 'furtividade', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'jogatina', 'luta', 'oficio', 'percepcao', 'pilotagem', 'pontaria'],
    proficiencias: [],
    habilidades: [
      [1, 'Ataque Furtivo', 'Uma vez por rodada, +1d6 de dano em alvo desprevenido (corpo a corpo ou alcance curto) ou flanqueado. Mais 1d6 a cada dois níveis. Não afeta quem é imune a críticos.'],
      [1, 'Especialista', 'Escolha perícias treinadas em número igual à Inteligência (no mínimo uma). Com 1 PM, dobra o bônus de treinamento num teste delas (menos ataque).'],
      [2, 'Evasão', EVASAO],
      [4, 'Esquiva Sobrenatural', 'Nunca é surpreendido.', 74],
      [8, 'Olhos nas Costas', 'Não pode ser flanqueado.', 74],
      [10, 'Evasão Aprimorada', EVASAO_APRIMORADA, 74],
      [20, 'A Pessoa Certa para o Trabalho', '5 PM: +10 em um ataque furtivo ou em perícia da lista de ladino.', 74],
    ],
  },
  {
    id: 'lutador', nome: 'Lutador', pagina: 76, pv: [20, 5], pm: 3,
    fixas: ['fortitude', 'luta'], quantas: 4,
    lista: ['acrobacia', 'adestramento', 'atletismo', 'enganacao', 'furtividade', 'iniciativa', 'intimidacao', 'oficio', 'percepcao', 'pontaria', 'reflexos'],
    proficiencias: [],
    habilidades: [
      [1, 'Briga', 'Ataque desarmado causa 1d6, letal ou não. Sobe nos níveis 5 (1d8), 9 (1d10), 13 (2d6) e 17 (2d8).'],
      [1, 'Golpe Relâmpago', 'Ao agredir desarmado, 1 PM por um ataque desarmado a mais.'],
      [3, 'Casca Grossa', 'Sem armadura pesada, soma a Constituição na Defesa, no máximo o seu nível. Mais +1 no 7º nível e a cada quatro depois.', 77],
      [5, 'Golpe Cruel', '+1 na margem de ameaça dos ataques desarmados.', 77],
      [9, 'Golpe Violento', '+1 no multiplicador de crítico dos ataques desarmados.', 77],
      [20, 'Dono da Rua', 'Dano desarmado de 2d10 e dois ataques desarmados ao agredir (três com Golpe Relâmpago).', 77],
    ],
  },
  {
    id: 'nobre', nome: 'Nobre', pagina: 79, pv: [16, 4], pm: 4,
    fixas: [['diplomacia', 'intimidacao'], 'vontade'], quantas: 4,
    lista: ['adestramento', 'atuacao', 'cavalgar', 'conhecimento', 'diplomacia', 'enganacao', 'fortitude', 'guerra', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'jogatina', 'luta', 'nobreza', 'oficio', 'percepcao', 'pontaria'],
    proficiencias: ['marciais', 'pesadas', 'escudos'],
    habilidades: [
      [1, 'Autoconfiança', 'Pode usar Carisma no lugar de Destreza na Defesa (não de armadura pesada).'],
      [1, 'Espólio', 'Recebe um item de até T$ 2.000.'],
      [1, 'Orgulho', 'Em um teste de perícia, gasta PM até o seu Carisma: +2 por PM.'],
      [2, 'Palavras Afiadas', 'Ação padrão e 1 PM: Diplomacia ou Intimidação contra a Vontade de uma criatura inteligente, por 2d6 de dano psíquico não letal (metade se perder). A 0 PV, ela se rende ou foge. A cada quatro níveis, +1 PM por mais 2d6.', 80],
      [3, 'Riqueza', 'Uma vez por aventura, teste de Carisma com bônus igual ao nível: recebe o resultado em tibares de ouro.', 80],
      [4, 'Gritar Ordens', 'Gasta PM até o Carisma: aliados em alcance curto ganham esse valor em perícias até o seu próximo turno.', 80],
      [5, 'Presença Aristocrática', '2 PM quando uma criatura inteligente tenta feri-lo: ela precisa passar em Vontade (CD Car) ou perde a ação. Uma vez por cena por criatura.', 80],
      [20, 'Realeza', '+5 na CD da Presença Aristocrática. Quem falha por 10 ou mais, ou cai a 0 PV por Palavras Afiadas, luta ao seu lado pelo resto da cena.', 80],
    ],
  },
  {
    id: 'paladino', nome: 'Paladino', pagina: 82, pv: [20, 5], pm: 3, pmAtributo: 'car',
    fixas: ['luta', 'vontade'], quantas: 2,
    lista: ['adestramento', 'atletismo', 'cavalgar', 'cura', 'diplomacia', 'fortitude', 'guerra', 'iniciativa', 'intuicao', 'nobreza', 'percepcao', 'religiao'],
    proficiencias: ['marciais', 'pesadas', 'escudos'], concedidos: 2,
    habilidades: [
      [1, 'Abençoado', 'Soma o Carisma no PM. Devoto de Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria, com dois poderes concedidos. Ou paladino do bem: sem poder concedido, só com o Código do Herói.'],
      [1, 'Código do Herói', 'Cumpre a palavra, ajuda inocentes que pedem e nunca mente, trapaceia ou rouba. Quem quebra o código fica sem PM até o dia seguinte.'],
      [1, 'Golpe Divino', '2 PM em um ataque corpo a corpo: soma o Carisma no ataque e +1d8 no dano. A cada quatro níveis, +1 PM por mais 1d8.'],
      [2, 'Cura pelas Mãos', 'Ação de movimento e 1 PM: cura 1d8+1 em si ou em quem tocar. A cada quatro níveis, +1 PM por mais 1d8+1. Do 6º em diante, +1 PM também remove uma condição.'],
      [3, 'Aura Sagrada', '1 PM por rodada: você e os aliados a até 9 m somam o seu Carisma nas resistências.', 84],
      [5, 'Bênção da Justiça', 'Escolha Égide Sagrada (2 PM: seu Carisma na Defesa, sua e dos aliados adjacentes) ou Montaria Sagrada (2 PM: invoca uma montaria veterana).', 84],
      [20, 'Vingador Sagrado', 'Ação completa e 10 PM: voo de 18 m, redução de dano 20 e Golpe Divino pela metade do custo e com mais dois dados.', 84],
    ],
  },
]

// Heróis de Arton, capítulo 1 -----------------------------------------------------------------------------------

type Variante = Omit<Partial<Dados>, 'habilidades'> & {
  id: string
  nome: string
  pagina: number
  de: string
  /** Habilidades que a variante mantém da classe básica. */
  mantem: string[]
  habilidades: H[]
  /** Quando não é do Heróis de Arton. */
  livro?: Livro
}

const VARIANTES: Variante[] = [
  {
    id: 'alquimista', nome: 'Alquimista', de: 'inventor', pagina: 22, fixas: ['oficio:alquimista', 'vontade'], mantem: ['Engenhosidade'],
    habilidades: [
      [1, 'Laboratório Pessoal', 'Começa com instrumentos de alquimista aprimorados e dez itens alquímicos, até T$ 300 no total.', 23],
      [2, 'Alquimista Iniciado', 'Recebe esse poder de inventor (livro base, p. 68): livro de fórmulas e fabricação de poções.', 23],
      [3, 'Mistura Básica', 'Usa catalisadores em itens alquímicos como se fossem magias.', 23],
      [5, 'Aplicação Rápida', 'Ação completa e 2 PM: usa dois preparados alquímicos de uma vez.', 23],
      [7, 'Magia Engarrafada', 'Mistura Básica e Aplicação Rápida valem também para poções.', 23],
      [8, 'Odores Alquímicos', 'Ação completa: percebe itens alquímicos e poções em alcance médio e identifica o que são.', 23],
      [9, 'Fabricar Emulsão', 'Fabrica óleos que dão um encanto a um item por uma cena. Dois encantos no 13º nível e três no 17º.', 23],
      [10, 'Mestre Alquimista', 'Recebe esse poder de inventor (livro base, p. 69).', 24],
      [11, 'Bombardeio Eficiente', '1 PM: o preparado ou a poção que causa dano ignora 10 de redução de dano.', 24],
      [20, 'Pedra Filosofal', 'Com a pedra, Cura Acelerada 10 e dois dados em Fortitude. Pode ser destruída para salvar você ou um aliado que caiu ou morreu.', 24],
    ],
  },
  {
    id: 'atleta', nome: 'Atleta', de: 'lutador', pagina: 24, fixas: ['atletismo', 'luta'],
    lista: ['acrobacia', 'adestramento', 'cavalgar', 'cura', 'fortitude', 'iniciativa', 'intimidacao', 'oficio', 'percepcao', 'pilotagem', 'pontaria', 'reflexos'],
    mantem: ['Briga', 'Casca Grossa'],
    habilidades: [
      [1, 'Façanha Atlética', 'Em um teste de perícia, gasta PM até a sua Força: +2 por PM.'],
      [2, 'Arremesso Atlético', 'Armas de arremesso têm um passo a mais de alcance e podem usar o dano de Briga. No 10º nível, contam como ataque desarmado.'],
      [2, 'Poderio Muscular', 'Lança Primor Atlético só em si, sem ser magia.', 25],
      [5, 'Mais Alto e Mais Rápido', '+3 m de deslocamento, e escalada e natação com metade dele.', 25],
      [9, 'Disciplina Atlética', 'Ao falhar em uma resistência, 2 PM para rolar de novo com Atletismo.', 25],
      [20, 'Corpo Ideal', 'Imune a cansaço, efeitos metabólicos e veneno, redução de dano 10 e 2d10 de dano desarmado e de arremesso.', 25],
    ],
  },
  {
    id: 'burgues', nome: 'Burguês', de: 'nobre', pagina: 26, pv: [12, 3], fixas: ['diplomacia', 'vontade'], quantas: 6, proficiencias: [], mantem: ['Orgulho'],
    habilidades: [
      [1, 'Meios de Produção', 'No começo de cada aventura, T$ 100 em dinheiro, itens mundanos ou poções. T$ 300 do 5º nível, T$ 600 do 11º e T$ 1.000 do 17º em diante.'],
      [1, 'Poder Monetário', 'Paga custos em PM com tibares de ouro (1 por PM), até o Carisma por vez e o seu nível por dia. Do 5º nível em diante, o dobro por dia.'],
      [2, 'Desmoralizar', 'Lança Perdição só em criaturas inteligentes, com os aprimoramentos de um clérigo do seu nível, sem ser magia.'],
      [3, 'Negociante Nato', 'Um dia de contatos e Diplomacia (CD 20): vende por 60% do preço, e mais 10% a cada 10 pontos acima da CD.', 27],
      [4, 'Suborno', 'Lança Enfeitiçar (Carisma), sem ser magia. +2 na CD se pagar com ouro.', 27],
      [5, 'Ostentação', 'Um item vestido a mais. +1 na CD das habilidades de burguês por item banhado a ouro, com gemas ou de mitral (um de cada).', 27],
      [9, 'Novo Rico', '+1 PM por nível de poder de cada item mágico vestido, depois de um dia de uso.', 27],
      [20, 'Magnata', 'Desmoralizar também reduz a CD das habilidades dos alvos. Cada tibar de ouro gasto em PM dá 10 PV temporários.', 27],
    ],
  },
  {
    id: 'duelista', nome: 'Duelista', de: 'bucaneiro', pagina: 28, quantas: 2,
    lista: ['acrobacia', 'atletismo', 'atuacao', 'diplomacia', 'fortitude', 'iniciativa', 'intimidacao', 'luta', 'oficio', 'percepcao', 'pilotagem', 'pontaria'],
    mantem: ['Insolência', 'Esquiva Sagaz'],
    habilidades: [
      [1, 'Duelo', '2 PM: +2 em ataque e dano contra um oponente em alcance curto até o fim da cena ou até atacar outro. A cada cinco níveis, +1 PM por mais +1.'],
      [2, 'Escola de Duelo', 'Escolha: Ambidestra (duas armas: +2 na Defesa e em Reflexos), Clássica (uma arma e a outra mão vazia: +2 no dano) ou de Tiro (proficiência com armas de fogo leves e de uma mão).'],
      [4, 'Truques de Capa', 'De capa esvoaçante, 2 PM por um truque: fintar mais rápido, +5 em Reflexos, Vontade ou Carisma, +9 m de deslocamento, amortecer queda ou cortar um dano pela metade.'],
      [10, 'Técnica Avançada', 'Um golpe novo conforme a escola de duelo.'],
      [20, 'Duelista Lendário', 'Usando a sua escola, 1 PM para rolar de novo um ataque seu ou obrigar o oponente a rolar o dele.', 29],
    ],
  },
  {
    id: 'ermitao', nome: 'Ermitão', de: 'druida', pagina: 29, pv: [12, 3], quantas: 2, proficiencias: [], mantem: ['Devoto Fiel', 'Magias'],
    habilidades: [
      [1, 'Empatia Selvagem', 'Como o druida, e fala também com plantas não inteligentes e espíritos.'],
      [3, 'Sítio Sagrado', 'Cuida de uma área de 5 km ligada a um tipo de terreno. Nesse terreno, soma a Sabedoria (no mínimo +1) em Furtividade, Percepção, Misticismo, Religião e Sobrevivência.', 30],
      [5, 'Vínculo com a Terra', 'Nos terrenos do seu sítio, magias custam −1 PM.', 30],
      [11, 'Temperado pelo Clima', 'Redução 5 contra o dano ligado a cada terreno do seu sítio.', 30],
      [20, 'Eixo de Pedras', 'Uma vez por aventura, guarda no sítio magias somando o seu nível + Sabedoria em PM, para soltar depois como ação livre.', 30],
    ],
  },
  {
    id: 'inovador', nome: 'Inovador', de: 'guerreiro', pagina: 31, fixas: [['luta', 'pontaria'], 'acrobacia'],
    lista: ['adestramento', 'atletismo', 'conhecimento', 'fortitude', 'guerra', 'iniciativa', 'intimidacao', 'investigacao', 'luta', 'oficio', 'pontaria', 'reflexos'],
    mantem: [],
    habilidades: [
      [1, 'Do Bom e do Melhor', 'Começa com uma arma, armadura ou escudo superior de até T$ 500, mas não é proficiente com o que não for superior ou mágico.'],
      [1, 'Sequência Especial', '2 PM: cada ataque com uma arma ainda não usada na sequência soma +1 em ataque e dano, até +2. A cada quatro níveis, +1 PM por mais +2 no limite.'],
      [2, 'Bombardeio Sequencial', 'A sequência vale também com itens alquímicos e poções (o bônus vai para a CD).'],
      [3, 'Acrobacia Defensiva', '2 PM ao sofrer dano: faz Acrobacia e desconta o resultado do dano.'],
      [4, 'Domínio Excêntrico', 'Uma semana com uma arma exótica ou de fogo superior ou mágica dá proficiência nela.'],
      [7, 'Técnica Revolucionária', '2 PM: dá às suas armas adaptável, ágil, alongada, dupla ou versátil até o fim do combate.'],
      [20, 'Estilo Único', 'Dois dos seus poderes de guerreiro ou de combate deixam de exigir tipo de arma.'],
    ],
  },
  {
    id: 'machado-de-pedra', nome: 'Machado de Pedra', de: 'barbaro', pagina: 32, quantas: 2, proficiencias: ['escudos'], mantem: ['Fúria', 'Instinto Selvagem'],
    habilidades: [
      [1, 'Grunhidos', 'Só fala a língua da sua comunidade, mais uma palavra de valkar por nível.', 33],
      [1, 'Machado de Pedra', 'Só sabe usar adaga, azagaia, clava, funda, lança, machadinha e tacape, com +1 em ataque e dano com elas, desarmado ou com armas naturais. Mais uma arma no 9º nível.', 33],
      [1, 'Tanga de Peles', 'Não é proficiente com armaduras. Sem armadura, soma a Constituição na Defesa. +1 no 3º nível e a cada quatro depois.', 33],
      [2, 'Fúria Primitiva', 'Sem armadura e com uma das suas armas, Fúria custa −1 PM. Uma vez por cena, ao entrar em fúria, PV temporários iguais a nível + Constituição.', 33],
      [5, 'Resiliência Primal', 'Redução de dano 3, e mais 3 a cada três níveis, até 15 no 17º.', 33],
      [20, 'Fúria Rústica', '5 PM ao entrar em fúria: Cura Acelerada 10 e um ataque desarmado a mais ao agredir.', 33],
    ],
  },
  {
    id: 'magimarcialista', nome: 'Magimarcialista', de: 'bardo', pagina: 34, pv: [16, 4], fixas: ['atuacao', 'luta'],
    lista: ['acrobacia', 'atletismo', 'cavalgar', 'conhecimento', 'diplomacia', 'enganacao', 'fortitude', 'guerra', 'iniciativa', 'jogatina', 'misticismo', 'reflexos'],
    mantem: ['Magias'],
    habilidades: [
      [1, 'Cadência Magimarcial', 'Lançar magia de bardo dá uma carga arcana, e agredir dá uma carga marcial. Guarda até o Carisma de cada, pela cena.'],
      [1, 'Magificação', 'Com pelo menos uma carga de cada, +2 em ataque e dano, e conta como sob Inspiração. Mais +1 a cada cinco níveis.'],
      [2, 'Bravado Magimarcial', 'Gasta uma carga marcial para uma magia custar −1 PM, ou uma arcana por +1d6 de dano em um ataque.'],
      [3, 'Dança Defensiva', 'Gasta uma carga marcial por +5 em uma resistência, ou uma arcana por redução 10 contra um dano.'],
      [7, 'Arte Sublime', 'Uma carga a mais dobra o efeito de Bravado ou de Dança Defensiva.'],
      [20, 'Crescendo Vitorioso', 'Começa o combate com uma carga de cada. Cargas marciais somam na CD, e arcanas em ataque e dano.'],
    ],
  },
  {
    id: 'necromante', nome: 'Necromante', de: 'arcanista', pagina: 35, pmAtributo: 'int', grupos: [],
    lista: ['conhecimento', 'cura', 'diplomacia', 'enganacao', 'fortitude', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'nobreza', 'oficio', 'percepcao'],
    mantem: ['Magias'],
    habilidades: [
      [1, 'Caminho do Necromante', 'Usa Inteligência. Aprende também necromancia divina, que precisa ser metade das suas magias, e nada de encantamento. Para lançar, gasta PV igual ao maior círculo que vai usar na cena.'],
      [1, 'Falar com Mortos', 'Conversa com mortos-vivos e usa Misticismo para persuadi-los. No 3º nível, 1 PM para falar com um cadáver.'],
      [2, 'Animar Cadáver', 'Ação completa e 3 PM: um cadáver vira parceiro iniciante, que pode ser sacrificado para cortar um dano pela metade. Veterano no 7º nível (6 PM) e mestre no 11º (9 PM).'],
      [3, 'Necrologia', '+2 em Cura, em Fortitude e na CD das magias de necromancia. Mais +1 a cada cinco níveis.'],
      [4, 'Distorção Necrótica', 'Uma magia de 1º círculo que conhece passa a contar como necromancia.'],
      [5, 'Necropotência', 'Gastando o dobro de PV na conexão, ganha 2 PM temporários quando derruba inimigos vivos com necromancia, até o seu nível por cena.'],
      [20, 'Domínio Sobre a Morte', 'Necromancia custa metade dos PM. Quem você mata com ela pode voltar como morto-vivo seu por 2 PM.'],
    ],
  },
  {
    id: 'santo', nome: 'Santo', de: 'paladino', pagina: 37, pm: 4, fixas: ['religiao', 'vontade'],
    lista: ['adestramento', 'atletismo', 'conhecimento', 'cura', 'diplomacia', 'fortitude', 'guerra', 'iniciativa', 'intuicao', 'luta', 'oficio', 'percepcao'],
    mantem: ['Código do Herói'],
    habilidades: [
      [1, 'Abençoado', 'Como o paladino (Carisma no PM e dois poderes concedidos), mas não pode ser um santo do bem: precisa de um deus.', 38],
      [1, 'Ladainha de Combate', 'Ação padrão e 2 PM, sustentada: você e os aliados a até 9 m têm +1 em ataque, dano e Defesa. A cada quatro níveis, +2 PM por mais +1. No 5º nível, +1d8 de luz contra o mal; no 9º, armas velozes.', 38],
      [2, 'Santo Curandeiro', 'Ação de movimento e PM até o Carisma: cada PM cura 2d8 no aliado mais ferido em alcance médio. No 6º nível, também remove uma condição.', 38],
      [3, 'Vaso do Espírito', '1 PM: soma o Carisma em uma resistência.', 38],
      [6, 'Mártir', '1 PM: dá o seu Carisma à resistência de um aliado. No 12º nível, uma vez por cena, sofre o efeito no lugar dele.', 38],
      [8, 'Pira Santa', 'Durante a Ladainha, ação de movimento e PM até o Carisma: 2d8 de luz por PM no inimigo de maior ND, que fica ofuscado.', 38],
      [20, 'Vingador Santificado', '+5 PM na Ladainha: dobra os bônus e dá imunidade a críticos e redução de dano 5 + Carisma.', 38],
    ],
  },
  {
    id: 'seteiro', nome: 'Seteiro', de: 'cacador', pagina: 39, fixas: ['pontaria', 'sobrevivencia'], proficiencias: ['marciais'],
    lista: ['adestramento', 'atletismo', 'cavalgar', 'cura', 'fortitude', 'furtividade', 'iniciativa', 'investigacao', 'luta', 'oficio', 'percepcao', 'reflexos'],
    mantem: ['Marca da Presa'],
    habilidades: [
      [1, 'Caminho do Atirador', 'As habilidades de seteiro ligadas a ataque só valem com arcos e bestas.'],
      [1, 'Tiro de Supressão', 'Cada acerto com arco ou besta na sua presa dá −1 no dano dela, até os PM gastos na Marca.'],
      [3, 'Evasão', EVASAO],
      [5, 'Disparo Constritor', '2 PM ao mirar: um dos disparos do turno também desarma, empurra ou quebra.'],
      [10, 'Rajada de Flechas', 'Ação completa e 2 PM: um ataque contra todos os inimigos a até 3 m de um ponto, com +2 no dano por acerto.'],
      [13, 'Evasão Aprimorada', EVASAO_APRIMORADA, 40],
      [15, 'Sentinela', 'Uma vez por rodada, 1 PM para atirar na sua presa quando ela acerta um aliado.', 40],
      [20, 'Mestre do Disparo', 'Marca da Presa vira ação livre, e uma vez por rodada há um disparo a mais contra a presa.', 40],
    ],
  },
  {
    id: 'usurpador', nome: 'Usurpador', de: 'clerigo', pagina: 40, pmAtributo: 'car', fixas: ['enganacao', 'vontade'], proficiencias: [], concedidos: 0,
    lista: ['atuacao', 'conhecimento', 'cura', 'diplomacia', 'furtividade', 'iniciativa', 'intimidacao', 'intuicao', 'misticismo', 'nobreza', 'oficio', 'percepcao', 'reflexos', 'religiao'],
    mantem: [],
    habilidades: [
      [1, 'Inimigo dos Deuses', 'Não pode ser devoto de nenhum deus.', 41],
      [1, 'Magias', 'Lança magias divinas (Carisma), mas não aprende nenhuma: usa Usurpar. Círculos novos nos níveis 5, 9, 13 e 17.', 41],
      [1, 'Usurpar', 'Lança qualquer magia divina do seu círculo passando em Enganação (CD 15 + PM). Falhando, perde os PM. −5 perto de um símbolo sagrado à vista.', 41],
      [2, 'Canalização Falsa', 'Canaliza energia positiva e negativa.', 41],
      [3, 'Discrição Divina', '+1 em Furtividade e resistências. Mais +1 a cada seis níveis.', 41],
      [4, 'Poder Capturado', 'Uma hora e Enganação (CD 20, +5 por uso no dia): usa até o fim do dia o poder concedido de um deus, como se fosse devoto.', 41],
      [20, 'Roubo Divino', 'Com Usurpar, cada 10 pontos em Enganação dá −1 PM no custo e +1 na CD.', 41],
    ],
  },
  {
    id: 'vassalo', nome: 'Vassalo', de: 'cavaleiro', pagina: 41, proficiencias: ['marciais', 'escudos'], semPoderes: true, mantem: ['Código de Honra', 'Baluarte'],
    habilidades: [
      [1, 'Jovem Pajem', 'Treinado em Adestramento ou Ofício (armeiro). Nos treinos de vassalo, se já for treinado, +2 na perícia.'],
      [1, 'Suserano', 'Serve a um nobre: +5 em Diplomacia e Intimidação com vassalos dele abaixo do seu nível, e casa e comida nas terras dele. Sem suserano, fica sem PM.'],
      [2, 'Valete', 'Treinado em Diplomacia ou Nobreza, e um poder de cavaleiro.', 42],
      [3, 'Escudeiro Aprendiz', 'Treinado em Cavalgar e proficiente com armaduras pesadas.', 42],
      [4, 'Guarda do Castelo', 'Treinado em Intuição, e um poder de cavaleiro.', 42],
      [5, 'Vigilante de Estradas', 'Recebe Montaria (do cavaleiro) e treino em Percepção.', 42],
      [6, 'Cavaleiro do Reino', 'Título de sir ou dame, um item superior com duas melhorias e um poder de cavaleiro.', 42],
      [7, 'Sargento do Reino', 'Um poder de cavaleiro ou de guerreiro.', 42],
      [8, 'Capitão do Reino', 'Recebe Escudeiro e Golpe Divino, como paladino do seu nível.', 42],
      [9, 'Lorde', 'Recebe Autoridade Feudal e escolhe um caminho: Soldado (um poder de guerreiro) ou Governante (um poder de nobre).', 42],
      [10, 'Barão', 'Recebe Título e um domínio de nível 1.', 42],
      [11, 'Visconde', 'Soldado: +1 PV por nível. Governante: +1 em Inteligência.', 42],
      [12, 'Conde', 'T$ 30.000 em itens mágicos emprestados por aventura, e um poder de cavaleiro ou geral.', 42],
      [13, 'Marquês', 'Soldado: redução de dano 5 e +2 na Defesa. Governante: soma o Carisma nas resistências.', 43],
      [14, 'Duque', 'O parceiro da Autoridade Feudal sobe um nível, e um poder de cavaleiro.', 43],
      [15, 'Arquiduque', 'Uma vez por rodada, 5 PM anulam o dano que uma criatura inteligente lhe causou.', 43],
      [16, 'Conselheiro Real', 'Um poder de cavaleiro e uma magia divina de até 4º círculo (Carisma).', 43],
      [17, 'Rei Mercenário', '3 pontos para distribuir: Soldado em Força, Destreza e Constituição; Governante em Inteligência, Sabedoria e Carisma.', 43],
      [18, 'Rei', '+1 em Carisma e um poder de cavaleiro.', 43],
      [19, 'Alto Rei', 'Itens mágicos emprestados sobem para T$ 100.000, e +2 no limite de parceiros.', 43],
      [20, 'Imperador', '+1 em dois atributos e uma magia divina de até 5º círculo (Carisma).', 43],
    ],
    grupos: [
      {
        id: 'pajem', nome: 'Jovem Pajem',
        opcoes: [
          { id: 'adestramento', nome: 'Adestramento', livro: 'Heróis de Arton', pagina: 41, treinos: ['adestramento'], texto: 'Treinado em Adestramento.' },
          { id: 'armeiro', nome: 'Ofício (armeiro)', livro: 'Heróis de Arton', pagina: 41, treinos: ['oficio:armeiro'], texto: 'Treinado em Ofício (armeiro).' },
        ],
      },
    ],
  },
  {
    id: 'ventanista', nome: 'Ventanista', de: 'ladino', pagina: 44, pmAtributo: 'car', circulos: CIRCULOS_MEIOS,
    lista: ['acrobacia', 'atletismo', 'atuacao', 'cavalgar', 'conhecimento', 'diplomacia', 'enganacao', 'furtividade', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'jogatina', 'nobreza', 'oficio', 'percepcao', 'pilotagem'],
    mantem: ['Evasão', 'Esquiva Sobrenatural', 'Olhos nas Costas', 'Evasão Aprimorada'],
    habilidades: [
      [1, 'Charme', 'Soma o Carisma no PM. Em um teste de perícia (menos ataque), gasta PM até o Carisma: +2 por PM.'],
      [1, 'Truques do Ofício', 'Lança magias arcanas de encantamento e ilusão (Inteligência), sem ser magia. Começa com duas e aprende uma a cada nível par. Círculos novos nos níveis 6, 10 e 14.'],
      [3, 'Disfarce Elaborado', 'Ao se disfarçar, −3 PM para usar um poder ligado ao disfarce. Mais um poder no 9º nível e outro no 15º.', 45],
      [7, 'Virar a Casaca', '1 PM: tira o disfarce e se esconde com Enganação, mesmo sem cobertura.', 45],
      [11, 'Provocação Ousada', 'Avisar os inimigos dos seus planos dá +2 a eles contra você, e 2 PM por turno a você, até o seu nível por cena.', 45],
      [20, 'O Grande Golpe', 'No começo da aventura, escolhe magias em número igual à Inteligência, cada uma para um tipo de cena, e as lança sem gastar PM.', 45],
    ],
  },
]

const TREINADOR: Dados = {
  id: 'treinador', nome: 'Treinador', pagina: 16, pv: [12, 3], pm: 4,
  fixas: ['adestramento', 'vontade'], quantas: 4,
  lista: ['atletismo', 'cavalgar', 'diplomacia', 'guerra', 'iniciativa', 'intimidacao', 'intuicao', 'luta', 'oficio', 'percepcao', 'pontaria', 'reflexos', 'religiao', 'sobrevivencia'],
  proficiencias: [],
  habilidades: [
    [1, 'Direcionar', '2 PM: soma o seu Carisma em um teste de perícia do seu melhor amigo em alcance curto.', 17],
    [1, 'Melhor Amigo', 'Um parceiro com ficha própria (p. 20), com dois truques e mais um a cada três níveis. Se ele morrer, um mês para treinar outro.', 17],
    [2, 'Domar Criatura', 'Ação de movimento e 1 PM: Adestramento contra a Vontade de uma criatura não inteligente, por 2d8 de dano psíquico (metade se perder). A 0 PV, ela se rende. A cada quatro níveis, +1 PM por mais 2d8. Do 5º em diante, pode controlá-la.', 17],
    [5, 'Treino Especializado', 'Escolha um segundo melhor amigo ou reforçar o que tem, com um truque, redução de dano 5 e +4 PV por nível.', 19],
    [6, 'Sincronia de Combate', 'Uma vez por rodada, 2 PM para atacar o alvo que o seu melhor amigo acertou.', 19],
    [20, 'Sincronia Perfeita', 'Ação de movimento e 6 PM: o amigo cresce um tamanho e ganha uma ação padrão por rodada, junto da sua, até o fim da cena.', 19],
  ],
}

// Deuses de Arton, capítulo 1 -----------------------------------------------------------------------------------

const FRADE: Dados = {
  id: 'frade', nome: 'Frade', pagina: 39, pv: [12, 3], pm: 6, pmAtributo: 'sab',
  fixas: ['religiao', 'vontade'], quantas: 4,
  lista: ['adestramento', 'atuacao', 'conhecimento', 'cura', 'diplomacia', 'fortitude', 'guerra', 'iniciativa', 'intimidacao', 'intuicao', 'investigacao', 'misticismo', 'oficio', 'percepcao', 'nobreza'],
  proficiencias: [], circulos: CIRCULOS_CHEIOS, concedidos: 2,
  habilidades: [
    [1, 'Devoto Fiel', 'Devoto de um deus maior, com dois poderes concedidos em vez de um. Ou cultua o Panteão inteiro: sem poder concedido, e só não pode usar armas de corte e perfuração.'],
    [1, 'Erudição', 'Em um teste de perícia (menos ataque), gasta PM até a Inteligência: +2 por PM.'],
    [1, 'Magias', `${CHEIAS('divinas', 'Sabedoria')} Armadura leve não atrapalha; a pesada pede teste de Misticismo.`],
    [2, 'Versiculário', 'Uma hora de estudo por dia prepara magias em número igual à Inteligência (no máximo o nível): cada uma ganha 1 PM para aprimoramentos.'],
    [5, 'Dádiva da Fé', 'Ação de movimento e até 2 PM por círculo: aura de 9 m com redução de dano (energia positiva) ou bônus de dano (negativa) igual à metade dos PM.', 41],
    [20, 'Solo Santificado', 'A Dádiva da Fé alcança 30 m e soma também na CD.', 41],
  ],
}

const PALADINO_DE_MARAH: Variante = {
  id: 'paladino-de-marah', nome: 'Paladino de Marah', de: 'paladino', livro: 'Deuses de Arton', pagina: 30, fixas: [['diplomacia', 'luta'], 'vontade'],
  lista: ['adestramento', 'atletismo', 'atuacao', 'cavalgar', 'cura', 'diplomacia', 'fortitude', 'guerra', 'iniciativa', 'intuicao', 'luta', 'nobreza', 'percepcao', 'religiao'],
  mantem: ['Código do Herói', 'Cura pelas Mãos', 'Aura Sagrada', 'Bênção da Justiça', 'Vingador Sagrado'],
  habilidades: [
    [1, 'Abençoado', 'Soma o Carisma no PM. Sempre devoto de Marah, com dois poderes concedidos.'],
    [
      1, 'Mensagem de Paz',
      'Ação padrão e 1 PM: Diplomacia contra a Vontade de alguém em alcance curto. Se vencer, −1 no ataque e no dano dele, que soma a cada uso e cai 1 por rodada; um lacaio fica pasmo. ' +
        'Mais −1 para cada 10 pontos de diferença. A cada quatro níveis, +1 PM por mais +5 no teste; do 5º em diante, +2 PM para atingir todos no alcance.',
    ],
  ],
}

function completar(d: Dados, livro: Livro): Classe {
  return { ...d, livro, habilidades: habs(livro, d.pagina, d.habilidades) }
}

function variante({ de, mantem, habilidades, livro = 'Heróis de Arton', ...v }: Variante): Classe {
  const base = BASE.find((c) => c.id === de)!
  const herdadas = habs('Livro base', base.pagina, base.habilidades.filter((h) => mantem.includes(h[1])))
  return {
    ...base,
    ...v,
    varianteDe: de,
    livro,
    habilidades: [...herdadas, ...habs(livro, v.pagina, habilidades)].sort((a, b) => a.nivel - b.nivel),
  }
}

export const CLASSES: Classe[] = [
  ...BASE.map((c) => completar(c, 'Livro base')),
  completar(TREINADOR, 'Heróis de Arton'),
  ...VARIANTES.map(variante),
  completar(FRADE, 'Deuses de Arton'),
  variante(PALADINO_DE_MARAH),
]

export const classeDe = (id: string | undefined): Classe | undefined => CLASSES.find((c) => c.id === id)

/** O que a ficha guarda (`sheet.classe`). */
export type ClasseEscolhida = {
  id: string
  nivel: number
  /** Opção marcada em cada grupo. */
  opcoes?: Record<string, string>
  /** Escolhas abertas: magias, escolas, poderes de classe… */
  notas?: string
}

/** Grupos que valem agora (a linhagem só existe para o feiticeiro). */
export function gruposDaClasse(classe: Classe, e: ClasseEscolhida): GrupoClasse[] {
  return (classe.grupos ?? []).filter((g) => !g.se || Object.values(e.opcoes ?? {}).includes(g.se))
}

export function opcoesDaClasse(classe: Classe, e: ClasseEscolhida): OpcaoClasse[] {
  return gruposDaClasse(classe, e).flatMap((g) => g.opcoes.filter((o) => o.id === e.opcoes?.[g.id]))
}

/** Todas as classes do personagem: a do 1º nível e as de multiclasse. */
export const classesDe = (e: { classe?: ClasseEscolhida | null; multiclasse?: ClasseEscolhida[] }): ClasseEscolhida[] => [...(e.classe ? [e.classe] : []), ...(e.multiclasse ?? [])]

/** Nível de personagem: a soma dos níveis de todas as classes (livro base, p. 35). */
export const nivelDe = (e: Parameters<typeof classesDe>[0]) => classesDe(e).reduce((s, c) => s + c.nivel, 0)

/** "Guerreiro 3 / Arcanista 2", ou só o nome com uma classe. */
export const classesTexto = (e: Parameters<typeof classesDe>[0]) => {
  const l = classesDe(e)
  return l.length > 1 ? l.map((c) => `${classeDe(c.id)?.nome} ${c.nivel}`).join(' / ') : l.map((c) => `${classeDe(c.id)?.nome}, ${c.nivel}º nível`).join('')
}
