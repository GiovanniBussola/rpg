import { CLASSES, classeDe, classesDe, nivelDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Treino } from './classes'
import { devocaoDe, pmDoDeusMenor, podeSerDevoto, quantosConcedidos } from './deuses'
import { distincaoDe } from './distincoes'
import { idDe } from './livros'
import { complicacaoDe, idadeDe, type Complicacao, type Marcada } from './opcionais'
import { atributosDaOrigem, origemDe, poderesDaOrigem, temUnico, treinosDaOrigem, type Origem, type OrigemEscolhida } from './origens'
import { OUTRAS_RACAS, PODERES, poderDe, quantasVezes, type Poder, type PoderEscolhido } from './poderes'
import { beneficiosDe, opcoesMarcadas, racaDe, type RacaEscolhida } from './racas'
import { ATRIBUTOS, PERICIAS, type AtributoId, type Oficio, type PericiaId, type Sheet } from './sheet'

/**
 * Contas da criação de personagem (livro base, cap. 1 e 2): perícias treinadas, PV, PM, valores de perícia
 * pré-requisitos dos poderes e aumentos de atributo que eles dão. Com mais de uma classe, cada uma conta com o próprio nível (p. 35). Subir de nível usa as mesmas contas, só pela diferença (`evolucao.ts`).
 */

/** Perícias escolhidas por fonte e nomes dos Ofícios de cada uma (vários separados por vírgula). */
export type EscolhaPericias = {
  /** Resposta de cada "uma ou outra" da classe, na ordem de `fixas`. */
  alternativas: Record<number, PericiaId>
  classe: Treino[]
  inteligencia: Treino[]
  outras: Treino[]
  oficios: Partial<Record<FonteOficio, string>>
}
export type FonteOficio = 'fixa' | 'raca' | 'origem' | 'classe' | 'inteligencia' | 'outras'

export const SEM_PERICIAS: EscolhaPericias = { alternativas: {}, classe: [], inteligencia: [], outras: [], oficios: {} }

export type Escolhas = {
  /** Já com a raça, os poderes e a idade somados (`outrosAtributos`). */
  atributos: Partial<Record<AtributoId, number>>
  raca: RacaEscolhida | null
  /** A classe do 1º nível: é dela que vêm os PV iniciais e as perícias. */
  classe: ClasseEscolhida | null
  /** As outras classes, na ordem em que entraram. */
  multiclasse: ClasseEscolhida[]
  origem: OrigemEscolhida | null
  /** `id` da devoção ou vazio. */
  divindade: string
  fundamentalista: boolean
  poderes: PoderEscolhido[]
  pericias: EscolhaPericias
  /** Treinadas de um personagem pronto (`sheet.treinadas`): valem no lugar de `pericias`. */
  prontas?: string[]
  /** Distinções em que o mestre o admitiu. */
  distincoes: Marcada[]
  /** `id` da faixa de idade ou vazio (jovem). */
  idade: string
  complicacoes: Marcada[]
}

/** O que começa vazio em todo personagem. */
export const SEM_EXTRAS = { multiclasse: [], distincoes: [], idade: '', complicacoes: [] } satisfies Partial<Escolhas>

/** Tabela 2-1 do livro base (p. 115): atributo-chave e se só vale treinada. */
const CHAVE: Record<PericiaId, AtributoId> = {
  acrobacia: 'des', adestramento: 'car', atletismo: 'for', atuacao: 'car', cavalgar: 'des', conhecimento: 'int', cura: 'sab',
  diplomacia: 'car', enganacao: 'car', fortitude: 'con', furtividade: 'des', guerra: 'int', iniciativa: 'des', intimidacao: 'car',
  intuicao: 'sab', investigacao: 'int', jogatina: 'car', ladinagem: 'des', luta: 'for', misticismo: 'int', nobreza: 'int',
  percepcao: 'sab', pilotagem: 'des', pontaria: 'des', reflexos: 'des', religiao: 'sab', sobrevivencia: 'sab', vontade: 'sab',
}
const SO_TREINADA: PericiaId[] = ['adestramento', 'atuacao', 'conhecimento', 'guerra', 'jogatina', 'ladinagem', 'misticismo', 'nobreza', 'pilotagem', 'religiao']
const RESISTENCIAS: PericiaId[] = ['fortitude', 'reflexos', 'vontade']

export const patamar = (nivel: number) => (nivel >= 17 ? 4 : nivel >= 11 ? 3 : nivel >= 5 ? 2 : 1)

export const nomeTreino = (t: string): string =>
  t === 'oficio' ? 'Ofício' : t.startsWith('oficio:') ? `Ofício (${t.slice(7)})` : (PERICIAS.find((p) => p.id === t)?.nome ?? t)

/** Golens e similares não têm origem (benefício Propósito de Criação), nem crianças. */
export function temOrigem({ raca, idade }: Pick<Escolhas, 'raca' | 'idade'>): boolean {
  const r = racaDe(raca?.id)
  return idade !== 'crianca' && (!r || !raca || !beneficiosDe(r, raca).some(([nome]) => nome === 'Propósito de Criação'))
}
export const origemEmVigor = (e: Pick<Escolhas, 'raca' | 'idade' | 'origem'>): Origem | undefined => (temOrigem(e) ? origemDe(e.origem?.id) : undefined)

/** Quantos benefícios da lista da origem se escolhem: o adolescente só tem um (Heróis de Arton, p. 289). */
export const beneficiosPorEscolher = (o: Origem, idade: string) => (idade === 'adolescente' ? Math.min(1, o.quantos) : o.quantos)

/** Nível na classe (básica ou variante dela); zero se não tem. */
export const nivelNa = (e: Pick<Escolhas, 'classe' | 'multiclasse'>, basica: string) => classesDe(e).filter((c) => classeBasica(c.id) === basica).reduce((n, c) => n + c.nivel, 0)

const complicacoesDe = (e: Escolhas): Complicacao[] => e.complicacoes.flatMap((x) => complicacaoDe(x.id) ?? [])

// Perícias treinadas ----------------------------------------------------------------------------------------------

/** Treinos que a raça dá sem escolha aberta. */
function treinosDaRaca(raca: RacaEscolhida | null): Treino[] {
  if (raca?.id === 'hobgoblin') return ['guerra']
  if (raca?.id === 'ceratops') return (raca.opcoes?.papel ?? []) as Treino[]
  return []
}

/** Vassalo (Heróis de Arton, p. 42): treinos dos títulos. A escolha do 2º nível é marcada em Outras. */
const TREINOS_DO_VASSALO: [nivel: number, pericia: PericiaId][] = [[3, 'cavalgar'], [4, 'intuicao'], [5, 'percepcao']]

function treinosDaClasse(classe: Classe, e: Escolhas): Treino[] {
  const fixas = classe.fixas.flatMap((f, i): Treino[] => (Array.isArray(f) ? (e.pericias.alternativas[i] && f.includes(e.pericias.alternativas[i]) ? [e.pericias.alternativas[i]] : []) : [f]))
  const opcoes = opcoesDaClasse(classe, e.classe!).flatMap((o) => o.treinos ?? [])
  const vassalo = classesDe(e).find((c) => c.id === 'vassalo')?.nivel ?? 0
  const titulos = TREINOS_DO_VASSALO.filter(([n]) => vassalo >= n).map(([, p]) => p)
  return [...fixas, ...opcoes, ...titulos]
}

export type Treinamento = {
  fixas: Treino[]
  raca: Treino[]
  origem: Treino[]
  classe: Treino[]
  inteligencia: Treino[]
  outras: Treino[]
  /** Quantas da lista da classe se escolhem (as da classe e as trocadas de uma origem sem escolha). */
  quantasClasse: number
  /** Quantas dessas vêm de perícia da origem que já era treinada. */
  trocas: number
  quantasInteligencia: number
}

/**
 * Perícias treinadas por fonte. Cada uma aparece só na primeira fonte que a dá: escolher na classe uma perícia
 * que depois vira fixa (ex.: ao trocar de origem) solta a escolha. "oficio" não conta como repetida, porque há vários.
 */
export function treinamento(e: Escolhas): Treinamento {
  const classe = classeDe(e.classe?.id)
  const origem = origemEmVigor(e)
  const vistas = new Set<string>()
  const novas = (l: Treino[]) => l.filter((t) => t === 'oficio' || (!vistas.has(t) && Boolean(vistas.add(t))))
  const fixas = classe ? novas(treinosDaClasse(classe, e)) : []
  const raca = novas(treinosDaRaca(e.raca))
  const daOrigem = origem ? treinosDaOrigem(origem, e.origem!) : []
  const origemNovas = novas(daOrigem)
  const trocas = origem?.quantos === 0 ? daOrigem.length - origemNovas.length : 0
  // O inculto escolhe duas a menos, e o adolescente cuja origem só tem um benefício, uma (Heróis de Arton, p. 284 e 289).
  const menos = (e.complicacoes.some((c) => c.id === 'inculto') ? 2 : 0) + (e.idade === 'adolescente' && origem?.quantos === 0 ? 1 : 0)
  const daClasse = classe ? classe.quantas + trocas : 0
  const quantasClasse = Math.max(0, daClasse - menos)
  const quantasInteligencia = classe ? Math.max(0, Math.max(0, e.atributos.int ?? 0) - Math.max(0, menos - daClasse)) : 0
  const daLista = classe ? e.pericias.classe.filter((t) => (classe.lista as Treino[]).includes(t)) : []
  return {
    fixas, raca, origem: origemNovas, trocas, quantasClasse, quantasInteligencia,
    classe: novas(daLista).slice(0, quantasClasse),
    inteligencia: novas(e.pericias.inteligencia).slice(0, quantasInteligencia),
    outras: novas(e.pericias.outras),
  }
}

const FONTES: [FonteOficio, keyof Treinamento][] = [
  ['fixa', 'fixas'], ['raca', 'raca'], ['origem', 'origem'], ['classe', 'classe'], ['inteligencia', 'inteligencia'], ['outras', 'outras'],
]

/** Fontes com um Ofício cujo tipo o jogador diz. */
export const oficiosPedidos = (t: Treinamento): FonteOficio[] => FONTES.filter(([, k]) => (t[k] as Treino[]).includes('oficio')).map(([f]) => f)

/** Todas as treinadas, sem repetir: ids de perícia e "oficio:nome". */
export function treinadas(e: Escolhas, t = treinamento(e)): string[] {
  if (e.prontas) return e.prontas
  const nomes = (f: FonteOficio) => (e.pericias.oficios[f] ?? '').split(',').map((n) => n.trim()).filter(Boolean)
  const vistas = new Set<string>()
  return FONTES.flatMap(([f, k]) => (t[k] as Treino[]).flatMap((p) => (p === 'oficio' ? nomes(f).map((n) => `oficio:${n}`) : [p]))).filter((p) => {
    const id = p.toLowerCase()
    return !vistas.has(id) && Boolean(vistas.add(id))
  })
}

/** Id de um ofício da ficha: o da lista de treinadas, sem ligar para maiúsculas, ou um novo. */
export const chaveDoOficio = (nome: string, lista: string[]) => lista.find((t) => t.toLowerCase() === `oficio:${nome.trim().toLowerCase()}`) ?? `oficio:${nome}`

// Bônus fixos -----------------------------------------------------------------------------------------------------

type Contexto = {
  /** Da classe do poder; no resto, de personagem. */
  nivel: number
  atr: (a: AtributoId) => number
  /** Bônus que cresce a cada dois outros poderes da Tormenta. */
  tormenta: number
  /** Quantos poderes da Tormenta tem. */
  daTormenta: number
  /** Linhagem do feiticeiro. */
  linhagem?: string
  /** Atributo-chave do arcanista. */
  chave: AtributoId
  /** Resposta do que o poder pede. */
  nota: (id: string) => string
  treinada: (id: PericiaId) => boolean
}
type Bonus = { pericias?: Partial<Record<string, number>>; pv?: number; pm?: number }

const em = (valor: number, ...ids: PericiaId[]): Bonus => ({ pericias: Object.fromEntries(ids.map((p) => [p, valor])) })
const de = (valor: number, ...ids: PericiaId[]) => () => em(valor, ...ids)

const DE_CARISMA = PERICIAS.map((p) => p.id).filter((p) => CHAVE[p] === 'car')

/** Só entram bônus sempre ligados, iguais em qualquer situação. */
const BONUS_RACA: Record<string, (c: Contexto) => Bonus> = {
  anao: ({ nivel }) => ({ pv: 2 + nivel }),
  elfo: ({ nivel }) => ({ pm: nivel, ...em(2, 'misticismo', 'percepcao') }),
  goblin: de(2, 'fortitude'),
  hynne: de(2, 'enganacao'),
  'suraggel/aggelus': de(2, 'diplomacia', 'intuicao'),
  'suraggel/sulfure': de(2, 'enganacao', 'furtividade'),
  finntroll: de(2, 'misticismo'),
  harpia: de(2, 'intimidacao', 'sobrevivencia'),
  hobgoblin: () => ({ pericias: { furtividade: 2, 'oficio:armeiro': 2 } }),
  kobolds: de(2, 'sobrevivencia'),
  'kobolds/ex-familiar': () => ({ pm: 2 }),
  'meio-orc': de(2, 'intimidacao'),
  minauro: de(2, 'diplomacia', 'investigacao'),
  'moreau/coelho': de(2, 'percepcao', 'reflexos'),
  'moreau/coruja': de(2, 'percepcao', 'vontade'),
  'moreau/crocodilo': de(2, 'furtividade'),
  'moreau/gato': de(2, 'furtividade', 'percepcao'),
  'moreau/leao': de(2, 'intimidacao', 'percepcao'),
  'moreau/morcego': de(2, 'furtividade', 'percepcao'),
  'moreau/serpente': de(2, 'furtividade', 'diplomacia'),
  nagah: de(2, 'enganacao'),
  nezumi: de(2, 'intimidacao'),
  orc: ({ atr }) => ({ pv: atr('for'), ...em(2, 'fortitude') }),
  pteros: de(2, 'percepcao', 'sobrevivencia'),
  tengu: de(2, 'percepcao'),
  'trog-anao': ({ nivel }) => ({ pv: nivel }),
  velocis: de(2, 'sobrevivencia'),
  voracis: de(2, 'atletismo', 'sobrevivencia'),
  'elfo-do-gelo': de(2, 'percepcao', 'sobrevivencia'),
  lamia: de(2, 'enganacao', 'furtividade'),
  salamandra: () => ({ pericias: { 'oficio:ferreiro': 2 } }),
  'duende/minusculo': de(5, 'furtividade'),
  'duende/pequeno': de(2, 'furtividade'),
  'duende/grande': de(-2, 'furtividade'),
  'duende/lingua-da-natureza': de(2, 'adestramento', 'sobrevivencia'),
  'duende/tabu-diplomacia': de(-5, 'diplomacia'),
  'duende/tabu-iniciativa': de(-5, 'iniciativa'),
  'duende/tabu-luta': de(-5, 'luta'),
  'duende/tabu-percepcao': de(-5, 'percepcao'),
  'duende/sonhos-malucos': () => ({ pm: 2 }),
  // Um atributo no lugar de outro, se for maior.
  eiradaan: ({ atr }) => em(Math.max(0, atr('sab') - atr('int')), 'misticismo'),
  galokk: ({ atr }) => em(Math.max(0, atr('for') - atr('car')), 'intimidacao'),
  'meio-elfo': ({ nivel }) => ({ pm: Math.ceil(nivel / 2), ...em(1, ...DE_CARISMA) }),
  satiro: ({ atr }) => ({ pericias: { atuacao: 2, fortitude: 2, atletismo: Math.max(0, atr('des') - atr('for')) } }),
  'suraggel/drashantyr': () => ({ pm: 1 }),
  'suraggel/nivenciuen': de(2, 'misticismo'),
  'suraggel/odisseia': de(2, 'iniciativa', 'percepcao'),
  'suraggel/ordine': de(2, 'intuicao', 'investigacao'),
  'suraggel/sora': de(2, 'nobreza', 'vontade'),
  'suraggel/terapolis': de(2, 'intuicao', 'vontade'),
  'suraggel/venomia': de(2, 'enganacao'),
  'suraggel/vitalia': ({ nivel }) => ({ pv: 5 * patamar(nivel) }),
}

/** Familiar e Familiar Aprimorado: só os que mudam a ficha. */
const familiar = (id: string) => ({ atr, chave, nota }: Contexto): Bonus => {
  const qual = nota(id)
  if (qual === 'Sapo') return { pv: atr(chave) }
  if (qual === 'Gato') return em(2, 'furtividade')
  // Atributo-chave no lugar de Constituição.
  if (qual === 'Rato') return em(Math.max(0, atr(chave) - atr('con')), 'fortitude')
  return {}
}

const BONUS_PODER: Record<string, (c: Contexto) => Bonus> = {
  vitalidade: ({ nivel }) => ({ pv: nivel, ...em(2, 'fortitude') }),
  'vontade-de-ferro': ({ nivel }) => ({ pm: Math.floor(nivel / 2), ...em(2, 'vontade') }),
  esquiva: de(2, 'reflexos'),
  'saque-rapido': de(2, 'iniciativa'),
  atletico: de(2, 'atletismo'),
  investigador: ({ atr }) => ({ pericias: { investigacao: 2, intuicao: atr('int') } }),
  'sentidos-agucados': de(2, 'percepcao'),
  'bencao-do-mana': ({ nivel }) => ({ pm: Math.ceil(nivel / 2) }),
  'escamas-draconicas': de(2, 'fortitude'),
  'astucia-da-serpente': de(2, 'enganacao', 'furtividade', 'intuicao'),
  'compreender-os-ermos': de(2, 'sobrevivencia'),
  'golpista-divino': de(2, 'enganacao', 'jogatina', 'ladinagem'),
  'mente-analitica': de(2, 'intuicao', 'investigacao', 'vontade'),
  'mente-vazia': de(2, 'iniciativa', 'percepcao', 'vontade'),
  'talento-artistico': de(2, 'acrobacia', 'atuacao', 'diplomacia'),
  'dom-da-vontade': de(2, 'vontade'),
  'perceber-farsas': de(5, 'intuicao'),
  'terror-profundo': de(2, 'intimidacao'),
  'dom-da-furtividade': ({ atr }) => em(atr('sab'), 'furtividade'),
  'pose-assustadora': de(2, 'intimidacao'),
  'coracao-de-pedra': ({ nivel }) => ({ pv: nivel }),
  'vitalidade-das-fadas': ({ nivel, atr }) => ({ pv: atr('car') + nivel - 1, ...em(atr('car'), 'fortitude') }),
  'estirpe-arcana': ({ nivel }) => ({ pm: 2 * patamar(nivel), ...em(2, 'misticismo') }),
  'chassi-gracioso': de(2, 'diplomacia'),
  // O +2 da raça vira +5.
  'crianca-da-luz': de(3, 'diplomacia', 'intuicao'),
  'crianca-das-trevas': de(3, 'enganacao', 'furtividade'),
  'canto-da-sereia': de(2, 'atuacao'),
  'faro-aprimorado': de(2, 'intuicao', 'investigacao', 'percepcao'),
  'fragrancia-de-rosas': de(2, 'diplomacia'),
  'ossos-afiados': de(2, 'intimidacao'),
  'dupla-prontidao': de(2, 'percepcao'),
  'devocao-iluminada': de(2, 'vontade'),
  'valentia-nata': de(5, 'iniciativa'),
  citadino: () => em(2, ...DE_CARISMA.filter((p) => p !== 'adestramento')),
  antenas: ({ tormenta }) => em(tormenta, 'iniciativa', 'percepcao', 'vontade'),
  'articulacoes-flexiveis': ({ tormenta }) => em(tormenta, 'acrobacia', 'furtividade', 'reflexos'),
  'maos-membranosas': ({ tormenta }) => em(tormenta, 'atletismo', 'fortitude'),
  'coracao-de-dragao': () => ({ pv: 2, pm: 2 }),
  'adestrar-montaria': de(2, 'adestramento'),
  'olhos-vermelhos': ({ tormenta }) => em(tormenta, 'intimidacao'),
  'predador-sorrateiro': de(5, 'furtividade'),
  // De classe
  'arcanista/familiar': familiar('arcanista/familiar'),
  'arcanista/familiar-aprimorado': familiar('arcanista/familiar-aprimorado'),
  'arcanista/heranca-superior': ({ linhagem, atr, daTormenta }) => (linhagem === 'draconica' ? { pv: atr('car') } : linhagem === 'rubra' ? { pm: 4 * daTormenta } : {}),
  'arcanista/poder-magico': ({ nivel }) => ({ pm: nivel }),
  'barbaro/totem-espiritual': ({ atr }) => ({ pm: atr('sab') }),
  'barbaro/espiritualista': ({ nivel }) => ({ pm: Math.ceil(nivel / 2) }),
  'bucaneiro/pernas-do-mar': de(2, 'acrobacia', 'atletismo'),
  'bucaneiro/presenca-paralisante': ({ atr }) => em(atr('car'), 'iniciativa'),
  'cacador/elo-com-a-natureza': ({ atr }) => ({ pm: atr('sab') }),
  'cacador/heroi-do-povo': de(2, ...RESISTENCIAS),
  'cavaleiro/etiqueta': de(2, 'diplomacia', 'nobreza'),
  'cavaleiro/grao-mestre': de(5, 'diplomacia', 'nobreza'),
  'cavaleiro/pajem': de(2, 'diplomacia'),
  'clerigo/acolito-escudeiro': de(2, 'religiao'),
  'druida/forca-dos-penhascos': de(2, 'fortitude'),
  'druida/liberdade-da-pradaria': de(2, 'reflexos'),
  'druida/tranquilidade-dos-lagos': de(2, 'vontade'),
  'druida/xama-mistico': ({ nivel }) => ({ pm: nivel }),
  'guerreiro/analise-tatica': de(2, 'guerra'),
  'guerreiro/velho-de-guerra': de(5, 'intimidacao'),
  'ladino/gatuno': de(2, 'atletismo'),
  'ladino/mente-criminosa': ({ atr }) => em(atr('int'), 'ladinagem', 'furtividade'),
  'ladino/senhor-do-submundo': de(5, 'intimidacao'),
  'ladino/sombra': de(2, 'furtividade'),
  'lutador/sarado': ({ atr }) => ({ pv: atr('for'), ...em(atr('for'), 'fortitude') }),
  'nobre/lider-energico': ({ atr }) => em(atr('car'), 'iniciativa'),
  'nobre/voz-poderosa': de(2, 'diplomacia', 'intimidacao'),
}

/** Marcas de distinção e poderes delas. `n`: quantos poderes da distinção tem, contando este. */
const BONUS_DISTINCAO: Record<string, (n: number, atr: Contexto['atr']) => Bonus> = {
  'bufao-de-hyninn': () => ({ pericias: { atuacao: 2, enganacao: 2, diplomacia: -2, intimidacao: -2 } }),
  'cacador-de-cabecas': () => em(2, 'furtividade'),
  'capitao-do-conclave-pirata': () => em(2, 'acrobacia', 'pilotagem'),
  'cavaleiro-da-luz': (_, atr) => em(atr('car'), 'guerra', 'nobreza'),
  'cavaleiro-de-khalmyr': () => em(2, 'fortitude', 'vontade'),
  'cavaleiro-feerico': (n) => ({ pm: n }),
  'chapeu-preto': () => ({ pericias: { intimidacao: 2, adestramento: -2, atuacao: -2, diplomacia: -2 } }),
  'dancarina-de-marah': (_, atr) => em(atr('sab'), 'atuacao'),
  'detetive-de-tanna-toh': () => em(5, 'intuicao', 'investigacao'),
  'forjador-liturgico': () => ({ pericias: { 'oficio:armeiro': 2 } }),
  'guardiao-da-realidade': () => em(5, ...RESISTENCIAS),
  'mestre-cozinheiro': () => ({ pericias: { 'oficio:cozinheiro': 2 } }),
  'mosqueteiro-de-rishantor': () => em(1, 'diplomacia'),
  mutagenista: () => ({ pericias: { fortitude: 2, 'oficio:alquimista': 2 } }),
  senador: (_, atr) => em(2 + Math.max(0, atr('car') - atr('int')), 'nobreza'),
  'campeao-de-dojo/caminhar-do-dragao': () => em(5, 'atletismo'),
  'capitao-do-conclave-pirata/sentenca-de-bolso': () => em(2, 'intimidacao'),
  'chapeu-preto/rapido-ou-morto': (n) => em(2 + Math.floor((n - 1) / 2), 'iniciativa'),
  'drogadora/perfume-intoxicante': (n) => em(2 + Math.floor((n - 1) / 2), 'adestramento', 'diplomacia'),
  'guardiao-da-realidade/detectar-anticriacao': (_, atr) => em(atr('car'), 'intuicao', 'percepcao'),
  'medico-de-salistick/saude-perfeita': (n) => ({ pm: 2 * n }),
  'pistoleiro-de-smokestone/rapido-no-gatilho': (n) => em(2 * n, 'iniciativa'),
  'professor-de-magia/introducao-a-magia': () => em(2, 'misticismo', 'vontade'),
  'senador/um-minotauro-de-bem': (n) => em(n, ...DE_CARISMA),
  'sumo-sacerdote/evolucao-espiritual': (n) => ({ pv: 5 * n, pm: 2 * n }),
  'vigarista/aquele-papinho': (n) => em(n, 'diplomacia', 'enganacao', 'intuicao'),
}
/** Quantos poderes da distinção tem. */
const daDistincao = (e: Escolhas, id: string) => e.poderes.filter((p) => poderDe(p.id)?.distincao === id).length

const VIRTUDE = 'paladino/virtude-paladinesca-'
/** PM pela quantidade de Virtudes Paladinescas (livro base, p. 84). */
const PM_VIRTUDES = [0, 1, 3, 6, 10, 15]

/** Benefício único da origem, quando ela o tem. */
const BONUS_ORIGEM: Record<string, (c: Contexto) => Bonus> = {
  artista: de(2, 'atuacao'),
  'assistente-de-laboratorio': de(2, 'fortitude'),
  'heroi-campones': ({ nivel }) => ({ pm: 3 * patamar(nivel) }),
  mensageiro: de(2, ...RESISTENCIAS),
  naufrago: () => ({ pv: 5, pm: 2 }),
  pedinte: de(2, 'enganacao', 'furtividade'),
  pescador: de(2, 'iniciativa'),
  'aprendiz-de-dragoeiro': de(2, 'reflexos'),
  'cativo-das-fadas': ({ nivel }) => ({ pv: nivel }),
  'criado-pelas-voracis': de(2, 'sobrevivencia'),
  'descendente-colleniano': de(2, 'percepcao'),
  'duyshidakk-infiltrado': de(2, 'furtividade', 'vontade'),
  'escudeiro-da-luz': () => ({ pm: 3 }),
  'estandarte-vivo': de(2, 'sobrevivencia'),
  'estudante-da-academia': ({ treinada }) => (treinada('misticismo') ? em(2, 'misticismo') : {}),
  'explorador-de-ruinas': de(2, 'ladinagem', 'percepcao', 'reflexos'),
  'insurgente-tapistano': ({ nivel }) => ({ pv: nivel + 2, ...em(1, ...RESISTENCIAS) }),
  'liricista-de-lenorienn': de(2, 'atuacao'),
  'nomade-sar-allan': de(2, 'fortitude', 'sobrevivencia'),
  'pescador-parrudo': () => ({ pv: 3, ...em(2, 'atletismo', 'fortitude', 'sobrevivencia') }),
  'plebeu-arcano': () => ({ pm: 2 }),
  'recruta-da-fenix': ({ nivel }) => ({ pv: nivel }),
  'tradicionalista-svalano': de(1, 'fortitude', 'vontade'),
  'trapaceiro-ahleniense': de(2, 'enganacao', 'furtividade'),
}

/** Habilidades de classe, pelo nome (as variantes herdam): valor conforme o nível. */
const BONUS_CLASSE: Record<string, (nivel: number) => Bonus> = {
  Rastreador: () => em(2, 'sobrevivencia'),
  'Instinto Selvagem': (n) => em(1 + Math.floor((n - 3) / 6), 'percepcao', 'reflexos'),
  'Esquiva Sagaz': (n) => em(1 + Math.floor((n - 3) / 4), 'reflexos'),
  'Discrição Divina': (n) => em(1 + Math.floor((n - 3) / 6), 'furtividade', ...RESISTENCIAS),
  Necrologia: (n) => em(2 + Math.floor((n - 3) / 5), 'cura', 'fortitude'),
}

/** Ids de todos os poderes: os marcados e os que vêm da origem. */
export function poderesTotais(e: Escolhas): string[] {
  const origem = origemEmVigor(e)
  return [...new Set([...(origem ? poderesDaOrigem(origem, e.origem!) : []), ...e.poderes.map((p) => p.id)])]
}

const daTormenta = (ids: string[]) => ids.filter((id) => poderDe(id)?.tipo === 'tormenta' || poderDe(id)?.tormenta).length

/** Opções marcadas em todas as classes: caminho, linhagem… */
const opcoesDeClasse = (e: Escolhas) => classesDe(e).flatMap((x) => opcoesDaClasse(classeDe(x.id)!, x))
const linhagem = (e: Escolhas) => opcoesDeClasse(e).find((o) => ['draconica', 'feerica', 'rubra', 'abencoada'].includes(o.id))?.id

/** Poderes da linhagem rubra que contam como da Tormenta, menos para perda de Carisma (livro base, p. 39; Heróis de Arton, p. 54). */
const RUBROS = ['arcanista/heranca-aprimorada', 'arcanista/heranca-superior', 'arcanista/apoteose-rubra']
const contamTormenta = (e: Escolhas, ids: string[]) => daTormenta(ids) + (linhagem(e) === 'rubra' ? ids.filter((id) => RUBROS.includes(id)).length : 0)

/** O que os poderes marcados, a idade e a origem somam nos atributos. */
export function outrosAtributos(e: Escolhas): Partial<Record<AtributoId, number>> {
  const r: Partial<Record<AtributoId, number>> = {}
  const somar = (a: AtributoId, n: number) => (r[a] = (r[a] ?? 0) + n)
  const tem = (id: string) => e.poderes.some((p) => p.id === id)
  for (const p of e.poderes) for (const [a, n] of Object.entries(p.atributos ?? {})) somar(a as AtributoId, n)
  if (tem('arcanista/heranca-superior') && linhagem(e) === 'feerica') somar('car', 2)
  if (tem('arcanista/heranca-superior') && linhagem(e) === 'abencoada') somar('sab', 1)
  if (tem('arcanista/apoteose-celestial')) {
    somar('sab', 1)
    somar('con', -1)
  }
  if (tem('amazona/rainha-amazona')) somar('car', 1)
  if (tem('medico-de-salistick/saude-perfeita')) somar('con', 1)
  for (const [a, n] of Object.entries(idadeDe(e.idade).mods ?? {})) somar(a as AtributoId, n)
  const origem = origemEmVigor(e)
  if (origem) for (const [a, n] of Object.entries(atributosDaOrigem(origem, e.origem!))) somar(a as AtributoId, n)
  return r
}

const NIVEIS_DO_VASSALO = [2, 4, 6, 7, 9, 12, 14, 16, 18]
/** Poderes que as classes dão até o nível, de classe ou gerais: nenhum no 1º nível de cada uma. */
export const poderesDasClasses = (e: Pick<Escolhas, 'classe' | 'multiclasse'>): number =>
  classesDe(e).reduce((s, c) => s + (classeDe(c.id)?.semPoderes ? NIVEIS_DO_VASSALO.filter((n) => n <= c.nivel).length : c.nivel - 1), 0)

/** Poderes gerais a mais: pela complicação da criação e pela do adulto (Heróis de Arton, p. 282 e 289). */
export function poderesDasComplicacoes(e: Escolhas): number {
  const l = complicacoesDe(e)
  return (l.some((c) => c.tipo !== 'idade') ? 1 : 0) + (e.idade === 'adulto' && l.some((c) => c.tipo === 'idade') ? 1 : 0)
}

/** Por que a complicação não serve a este personagem; nulo = serve (Heróis de Arton, p. 282 a 285). */
export function impedimento(c: Complicacao, e: Escolhas): string | null {
  if (c.classe) {
    const nome = classeDe(c.classe)!.nome.toLowerCase()
    if (classeBasica(e.classe?.id) !== c.classe) return `Só para quem começou como ${nome}.`
    if (nivelNa(e, c.classe) * 2 < nivelDe(e)) return `Pede ao menos metade dos níveis em ${nome}.`
    if (c.opcao && !opcoesDeClasse(e).some((o) => o.nome === c.opcao)) return `Só para ${c.opcao.toLowerCase()}.`
  }
  if (c.id === 'cria-de-nimb' && e.divindade === 'Nimb') return 'Não serve a devotos de Nimb.'
  if (c.id === 'crise-de-fe' && e.divindade) return 'Quem a tem não pode ser devoto.'
  return null
}

/** O que falta ou não combina em idade e complicações; nulo = está completo. */
export function faltaNosOpcionais(e: Escolhas): string | null {
  const idade = idadeDe(e.idade)
  const l = complicacoesDe(e)
  const daIdade = l.filter((c) => c.tipo === 'idade').length
  if (idade.id !== 'adulto' && daIdade < idade.complicacoes) return `${idade.nome}: escolha ${idade.complicacoes} complicações de idade (${daIdade} até agora).`
  const errada = l.find((c) => impedimento(c, e))
  return errada ? `${errada.nome}: ${impedimento(errada, e)}` : null
}

/** Marcados que gastam escolha: os que a devoção concede não contam, e os presentes a mais do duende contam. */
export function poderesGastos(e: Escolhas): number {
  const concedidos = e.poderes.filter((p) => poderDe(p.id)?.deuses?.includes(e.divindade)).length
  const presentes = e.raca?.id === 'duende' ? Math.max(0, (e.raca.opcoes?.presentes?.length ?? 0) - 3) : 0
  return presentes + e.poderes.reduce((s, p) => s + quantasVezes(p), 0) - Math.min(concedidos, quantosConcedidos(devocaoDe(e.divindade), classesDe(e), e.fundamentalista))
}

/** Id da classe básica: uma variante usa os poderes dela. */
export const classeBasica = (id: string | undefined) => classeDe(id)?.varianteDe ?? id

/** Carisma que os poderes da Tormenta tiram (livro base, p. 136). Não é descontado: linhagem rubra e outros casos mudam a conta. */
export function carismaPerdido(e: Escolhas): number {
  const ids = poderesTotais(e)
  const n = daTormenta(ids) - (ids.includes('afinidade-com-a-tormenta') ? 1 : 0)
  return n > 0 ? 1 + Math.floor((n - 1) / 2) : 0
}

function bonusEmVigor(e: Escolhas): Bonus[] {
  const nivel = nivelDe(e)
  const poderes = poderesTotais(e)
  const tormenta = contamTormenta(e, poderes)
  const arcanista = classesDe(e).find((c) => classeBasica(c.id) === 'arcanista')
  const c: Contexto = {
    nivel,
    atr: (a) => e.atributos[a] ?? 0,
    tormenta: 1 + Math.floor((tormenta - 1) / 2),
    daTormenta: tormenta,
    linhagem: linhagem(e),
    chave: opcoesDeClasse(e).find((o) => o.pmAtributo)?.pmAtributo ?? classeDe((arcanista ?? e.classe!).id)!.pmAtributo ?? 'int',
    nota: (id) => e.poderes.find((p) => p.id === id)?.nota ?? '',
    treinada: (id) => treinadas(e).includes(id),
  }
  const raca = racaDe(e.raca?.id)
  const marcadas = raca && e.raca ? opcoesMarcadas(raca, e.raca) : []
  const trocados = marcadas.flatMap((o) => o.troca ?? [])
  const chaves = raca
    ? [raca.id, ...marcadas.filter((o) => !o.beneficios?.length || o.beneficios.some(([nome]) => !trocados.includes(nome))).map((o) => `${raca.id}/${o.id}`)]
    : []
  const origem = origemEmVigor(e)
  const devocao = devocaoDe(e.divindade)
  const classes = classesDe(e)
  return [
    // Devoção Ampla (Deuses de Arton, p. 11).
    devocao?.ampla && podeSerDevoto(devocao, e.raca, classes).ok ? { pm: 2 * patamar(nivel) } : undefined,
    { pm: pmDoDeusMenor(devocao, classes, nivel) },
    ...chaves.map((k) => BONUS_RACA[k]?.(c)),
    ...poderes.map((k) => {
      const { classe, distincao } = poderDe(k) ?? {}
      if (distincao) return BONUS_DISTINCAO[k]?.(daDistincao(e, distincao), c.atr)
      return BONUS_PODER[k]?.(classe ? { ...c, nivel: nivelNa(e, classe) || nivel } : c)
    }),
    ...e.distincoes.map((d) => BONUS_DISTINCAO[d.id]?.(daDistincao(e, d.id), c.atr)),
    ...[idadeDe(e.idade), ...complicacoesDe(e)].map(({ efeito: x }) => x && { pericias: x.pericias, pv: (x.pv ?? 0) + nivel * (x.pvNivel ?? 0), pm: (x.pm ?? 0) + nivel * (x.pmNivel ?? 0) }),
    { pm: PM_VIRTUDES[Math.min(5, poderes.filter((k) => k.startsWith(VIRTUDE)).length)] },
    origem && temUnico(origem, e.origem!) ? BONUS_ORIGEM[origem.id]?.(c) : undefined,
    ...classes.flatMap((x) => classeDe(x.id)!.habilidades.filter((h) => h.nivel <= x.nivel).map((h) => BONUS_CLASSE[h.nome]?.(x.nivel))),
  ].filter((b) => b !== undefined)
}

// Resultado -------------------------------------------------------------------------------------------------------

export type Calculo = { pv: number; pm: number; pericias: Partial<Record<PericiaId, number>>; oficios: Oficio[]; treinadas: string[]; /** Valor de qualquer perícia ou "oficio:nome", treinada ou não. */ valor: (id: string) => number }

/** PV, PM e perícias no nível escolhido. Nulo enquanto não há classe. */
export function calcular(e: Escolhas): Calculo | null {
  const classe = classeDe(e.classe?.id)
  if (!classe || !e.classe) return null
  const nivel = nivelDe(e)
  const atr = (a: AtributoId) => e.atributos[a] ?? 0
  const bonus = bonusEmVigor(e)
  const soma = (k: 'pv' | 'pm') => bonus.reduce((s, b) => s + (b[k] ?? 0), 0)
  const opcoes = opcoesDeClasse(e)

  // Dom da Esperança usa Sabedoria no lugar de Constituição.
  const vigor = atr(poderesTotais(e).includes('dom-da-esperanca') ? 'sab' : 'con')
  // Só o 1º nível de personagem dá os PV iniciais: a classe nova entra com os de um nível seguinte.
  const porNiveis = classesDe(e).reduce((s, c, i) => s + (i === 0 ? c.nivel - 1 : c.nivel) * Math.max(1, classeDe(c.id)!.pv[1] + vigor), 0)
  const pv = classe.pv[0] + vigor + opcoes.reduce((s, o) => s + (o.pvAtributo ? atr(o.pvAtributo) : 0), 0) + porNiveis + soma('pv')
  // O mesmo atributo não soma duas vezes no PM (livro base, p. 226).
  const pmAtributos = new Set([...classesDe(e).map((c) => classeDe(c.id)!.pmAtributo), ...opcoes.map((o) => o.pmAtributo)].filter((a) => a !== undefined))
  const pm = classesDe(e).reduce((s, c) => s + classeDe(c.id)!.pm * c.nivel, 0) + [...pmAtributos].reduce((s, a) => s + atr(a), 0) + soma('pm')

  const lista = treinadas(e)
  const treino = nivel >= 15 ? 6 : nivel >= 7 ? 4 : 2
  // O turrão não soma metade do nível no que não treinou (Heróis de Arton, p. 291).
  const turrao = e.complicacoes.some((c) => c.id === 'turrao')
  const valor = (id: string) =>
    (turrao && !lista.includes(id) ? 0 : Math.floor(nivel / 2)) + atr(CHAVE[id as PericiaId] ?? 'int') + (lista.includes(id) ? treino : 0) + bonus.reduce((s, b) => s + (b.pericias?.[id.toLowerCase()] ?? 0), 0)
  return {
    pv: Math.max(1, pv),
    pm: Math.max(0, pm),
    pericias: Object.fromEntries(
      PERICIAS.filter((p) => lista.includes(p.id) || !SO_TREINADA.includes(p.id)).map((p) => [p.id, valor(p.id)]),
    ),
    oficios: lista.filter((t) => t.startsWith('oficio:')).map((t) => ({ nome: t.slice(7), valor: valor(t) })),
    treinadas: lista,
    valor,
  }
}

// Pré-requisitos --------------------------------------------------------------------------------------------------

/** `ok` nulo: o sistema não tem como conferir. */
export type Requisito = { texto: string; ok: boolean | null }

const SIGLAS: Record<string, AtributoId> = Object.fromEntries(ATRIBUTOS.map((a) => [a.sigla[0] + a.sigla.slice(1).toLowerCase(), a.id]))
const ID_PERICIA = new Map(PERICIAS.map((p) => [p.nome as string, p.id as string]))
/** Nomes que servem de pré-requisito e dá para conferir: poderes, classes, habilidades e opções delas. */
const CONHECIDOS = new Set([
  ...PODERES.map((p) => idDe(p.nome)),
  ...CLASSES.flatMap((c) => [c.nome, ...c.habilidades.map((h) => h.nome), ...(c.grupos ?? []).flatMap((g) => g.opcoes.map((o) => o.nome))]).map(idDe),
])

/** Poderes que dão acesso a outros de fora da classe: [poder, de qual classe (nulo = qualquer)]. */
const PORTAS: [id: string, classe: string | null][] = [['alma-livre', null], ['cavaleiro/cavaleiro-sagrado', 'paladino'], ['paladino/paladino-do-reino', 'cavaleiro']]
/** Vassalo (Heróis de Arton, p. 42): níveis em que passa a poder escolher de outra classe. */
const VASSALO: Record<string, number> = { guerreiro: 7, nobre: 9 }
/** Variantes que não podem escolher um poder da classe básica. */
const PROIBIDOS: Record<string, string> = { ermitao: 'druida/forma-selvagem', usurpador: 'clerigo/conhecimento-magico' }

/** O vassalo recebe habilidades e poderes de outras classes dentro dos seus títulos. */
const FIXOS_DO_VASSALO: [nivel: number, nome: string][] = [[5, 'Montaria'], [8, 'Escudeiro'], [8, 'Golpe Divino'], [9, 'Autoridade Feudal'], [10, 'Título']]

/** Nomes do que todas as classes já deram. */
export const habilidadesDe = (e: Pick<Escolhas, 'classe' | 'multiclasse'>): string[] => classesDe(e).flatMap(habilidadesDaClasse)

/** Nomes do que a classe já deu até o nível: habilidades e opções marcadas. */
export function habilidadesDaClasse(e: ClasseEscolhida | null): string[] {
  const classe = classeDe(e?.id)
  if (!classe || !e) return []
  return [
    ...classe.habilidades.filter((h) => h.nivel <= e.nivel).map((h) => h.nome),
    ...opcoesDaClasse(classe, e).map((o) => o.nome),
    ...(classe.id === 'vassalo' ? FIXOS_DO_VASSALO.filter(([n]) => n <= e.nivel).map(([, nome]) => nome) : []),
  ]
}

/** Classe do poder: as minhas, a da variante e as exceções. */
function daMinhaClasse(poder: Poder, e: Escolhas): Requisito[] {
  if (!poder.classe || !e.classe) return []
  const r: Requisito[] = []
  const minhas = classesDe(e)
  if (poder.so) r.push({ texto: `Ser ${classeDe(poder.so)!.nome.toLowerCase()}`, ok: minhas.some((c) => c.id === poder.so) })
  else if (!minhas.some((c) => classeBasica(c.id) === poder.classe)) {
    const ok =
      PORTAS.some(([id, classe]) => (!classe || classe === poder.classe) && e.poderes.some((p) => p.id === id)) ||
      minhas.some((c) => c.id === 'vassalo' && c.nivel >= (VASSALO[poder.classe!] ?? 99))
    r.push({ texto: `Ser ${classeDe(poder.classe)!.nome.toLowerCase()}`, ok })
  }
  const proibida = minhas.find((c) => PROIBIDOS[c.id] === poder.id)
  if (proibida) r.push({ texto: `Não ser ${classeDe(proibida.id)!.nome.toLowerCase()}`, ok: false })
  return r
}

/** Grupos de poderes citados em "Um poder de …", pelo começo do nome. */
const comecaCom = (grupo: string, nome: string) =>
  nome !== 'Brado Vitorioso' && (nome.startsWith(`${grupo}:`) || nome.startsWith(`${grupo} de Combate:`) || (grupo === 'Brado' && nome.startsWith('Brado ')))

export function nomeDaRaca(chave: string): string {
  const [id, opcao] = chave.split('/')
  const raca = racaDe(id)
  const o = opcao && raca?.grupos?.flatMap((g) => g.opcoes).find((x) => x.id === opcao)
  return (raca?.nome ?? OUTRAS_RACAS[id]) + (o ? ` (${o.nome.replace(/ \(.*/, '').toLowerCase()})` : '')
}

/** Situação de cada pré-requisito. É só aviso: quem decide é o mestre. */
export function requisitos(poder: Poder, e: Escolhas, lista = treinadas(e)): Requisito[] {
  const minhas = classesDe(e)
  const classes = minhas.map((c) => classeDe(c.id)!)
  const total = nivelDe(e)
  /** Nos poderes de classe, o nível pedido é o da classe; nos outros, o de personagem. */
  const nivel = (poder.classe && nivelNa(e, poder.classe)) || total
  const outros = poderesTotais(e).filter((id) => id !== poder.id)
  const nota = (id: string) => e.poderes.find((p) => p.id === id)?.nota ?? ''
  const circulo = Math.max(0, ...minhas.map((c, i) => classes[i].circulos?.filter((n) => n <= c.nivel).length ?? 0))
  const habilidades = habilidadesDe(e)
  const devocao = devocaoDe(e.divindade)
  const nomes = outros.map((id) => poderDe(id)!.nome)
  /** Tudo que se tem e pode servir de pré-requisito, pelo nome. */
  const meus = new Set([...nomes, ...habilidades].map(idDe))

  const treinado = (nome: string) => {
    const id = ID_PERICIA.get(nome)
    if (id) return lista.includes(id)
    if (nome === 'Ofício') return lista.some((t) => t.startsWith('oficio:'))
    const oficio = nome.match(/^Ofício \((.+)\)$/)?.[1]
    return oficio ? lista.some((t) => t.toLowerCase() === `oficio:${oficio}`) : null
  }
  /** Poder, habilidade de classe ou a própria classe, pelo nome. */
  const possui = (nome: string): boolean | null => {
    const foco = nome.match(/^(.+) \((.+)\)$/)
    if (foco) return outros.includes(idDe(foco[1])) && idDe(nota(idDe(foco[1]))).includes(idDe(foco[2]))
    if (meus.has(idDe(nome)) || classes.some((c) => c.nome === nome || classeDe(c.varianteDe)?.nome === nome)) return true
    return CONHECIDOS.has(idDe(nome)) ? false : null
  }
  /** "A ou B": basta um; se nenhum e algum não dá para conferir, fica em dúvida. */
  const algum = (partes: string[], f: (p: string) => boolean | null) => {
    const r = partes.map(f)
    return r.includes(true) ? true : r.includes(null) ? null : false
  }

  /** Só a classe do 1º nível dá proficiências. */
  const classe = classes[0] as Classe | undefined

  function conferir(p: string): boolean | null {
    let m: RegExpMatchArray | null
    if (p === 'Car −1 ou menor') return (e.atributos.car ?? 0) <= -1
    if ((m = p.match(/^([A-Z][a-z]{2}) (\d)$/))) return (e.atributos[SIGLAS[m[1]]] ?? 0) >= Number(m[2])
    if ((m = p.match(/^(\d+)º nível$/))) return nivel >= Number(m[1])
    if ((m = p.match(/^(\d) poder(?:es)? da Tormenta$/))) return contamTormenta(e, outros) >= Number(m[1])
    if ((m = p.match(/^Treinado em (.+)$/))) return algum(m[1].split(' ou '), treinado)
    if ((m = p.match(/^Magias de (\d)º círculo$/))) return circulo >= Number(m[1])
    if (p === 'Magias') return circulo >= 1
    if (p === 'Habilidade Magias') return habilidades.includes('Magias')
    if (p === 'Magias divinas' || p === 'Magias arcanas') return circulo >= 1 ? null : false
    if ((m = p.match(/^(\d) (?:outros? )?poder(?:es)? da distinção$/))) return outros.filter((id) => poderDe(id)?.distincao === poder.distincao).length >= Number(m[1])
    if ((m = p.match(/^(\d) poder(?:es)? concedidos? de (.+)$/))) return outros.filter((id) => poderDe(id)?.deuses?.includes(m![2])).length >= Number(m[1])
    if ((m = p.match(/^(Um|Dois) poder(?:es)? de (magia|aprimoramento)$/))) {
      const deMagia = outros.filter((id) => poderDe(id)?.tipo === 'magia').length
      return m[2] === 'magia' ? deMagia >= 2 : deMagia >= (m[1] === 'Um' ? 1 : 2) ? null : false
    }
    if (p === 'Não ser devoto, a não ser de Aharadak') return !e.divindade || e.divindade === 'Aharadak'
    if (p === 'Ser duyshidakk') return e.raca && ['goblin', 'hobgoblin', 'bugbear', 'orc', 'ogro'].includes(e.raca.id) ? true : null
    if (p === 'Proficiência com armas marciais') return classe?.proficiencias.includes('marciais') || (outros.includes('proficiencia') && idDe(nota('proficiencia')).includes('marciais')) || null
    if ((m = p.match(/^(Um|Dois) poder(?:es)? de (.+)$/))) return nomes.filter((n) => comecaCom(m![2], n)).length >= (m[1] === 'Um' ? 1 : 2)
    if (p === 'Ter um familiar') return meus.has('familiar') || null
    if (p === 'Não ter Forma Selvagem') return !meus.has('forma-selvagem')
    if (p === 'Devoto de um deus maior') return Boolean(devocao) && !devocao!.ampla && !devocao!.status
    if ((m = p.match(/^Devoto de (.+)$/)) && p !== 'Devoto de um deus de energia positiva') return m[1].split(/, | ou /).includes(e.divindade)
    if (p === 'Não ser humano') return e.raca ? e.raca.id !== 'humano' : null
    if (p === 'Outro poder de grupo') return outros.some((id) => poderDe(id)?.tipo === 'grupo' && id !== 'exercito-de-um-grupo-so')
    if (p === 'Devoto de um deus de energia positiva') return devocao ? { Positiva: true, Qualquer: null, Negativa: false }[devocao.energia] : false
    if ((m = p.match(/^Proficiência com (armaduras pesadas|escudos)$/))) {
      const qual = m[1] === 'escudos' ? 'escudos' : 'pesadas'
      if (classe?.proficiencias.includes(qual) || (qual === 'pesadas' && minhas.some((c) => c.id === 'vassalo' && c.nivel >= 3))) return true
      return outros.includes('proficiencia') && idDe(nota('proficiencia')).includes(qual.slice(0, -1))
    }
    return algum(p.split(' ou '), possui)
  }

  const r = poder.pre.map((texto) => ({ texto, ok: conferir(texto) }))
  if (poder.deuses) r.unshift({ texto: `Devoto de ${poder.deuses.join(' ou ')}`, ok: poder.deuses.includes(e.divindade) })
  if (poder.racas) {
    const daRaca = e.raca ? [e.raca.id, ...Object.values(e.raca.opcoes ?? {}).flat().map((o) => `${e.raca!.id}/${o}`)] : []
    // O meio-elfo conta como elfo.
    if (e.raca?.id === 'meio-elfo') daRaca.push('elfo')
    r.unshift({ texto: poder.racas.map(nomeDaRaca).join(', '), ok: poder.racas.some((x) => daRaca.includes(x)) })
  }
  if (poder.distincao) {
    r.unshift({ texto: `Entrar na distinção ${distincaoDe(poder.distincao)!.nome}`, ok: e.distincoes.some((d) => d.id === poder.distincao) })
    if (!poder.pre.some((p) => /º nível$/.test(p))) r.push({ texto: '5º nível', ok: total >= 5 })
  }
  return [...daMinhaClasse(poder, e), ...r]
}

/** Parte da ficha que não é editada na tela: o editor grava os números e mantém isto como está. */
export function daCriacao(s: Sheet | undefined): Omit<Sheet, 'atributos' | 'pericias' | 'oficios'> {
  const { atributos: _a, pericias: _p, oficios: _o, ...resto } = s ?? {}
  return resto
}
