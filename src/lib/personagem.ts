import { CLASSES, classeDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Treino } from './classes'
import { devocaoDe, podeSerDevoto, quantosConcedidos } from './deuses'
import { idDe } from './livros'
import { origemDe, poderesDaOrigem, temUnico, treinosDaOrigem, type OrigemEscolhida } from './origens'
import { OUTRAS_RACAS, PODERES, poderDe, quantasVezes, type Poder, type PoderEscolhido } from './poderes'
import { beneficiosDe, opcoesMarcadas, racaDe, type RacaEscolhida } from './racas'
import { ATRIBUTOS, PERICIAS, type AtributoId, type Oficio, type PericiaId, type Sheet } from './sheet'

/**
 * Contas da criação de personagem (livro base, cap. 1 e 2): perícias treinadas, PV, PM, valores de perícia
 * pré-requisitos dos poderes e aumentos de atributo que eles dão. Subir de nível usa as mesmas contas, só pela diferença (`evolucao.ts`).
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
  /** Já com a raça e os poderes somados (`atributosDosPoderes`). */
  atributos: Partial<Record<AtributoId, number>>
  raca: RacaEscolhida | null
  classe: ClasseEscolhida | null
  origem: OrigemEscolhida | null
  /** `id` da devoção ou vazio. */
  divindade: string
  fundamentalista: boolean
  poderes: PoderEscolhido[]
  pericias: EscolhaPericias
  /** Treinadas de um personagem pronto (`sheet.treinadas`): valem no lugar de `pericias`. */
  prontas?: string[]
}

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

/** Golens e similares não têm origem (benefício Propósito de Criação). */
export function temOrigem(raca: RacaEscolhida | null): boolean {
  const r = racaDe(raca?.id)
  return !r || !raca || !beneficiosDe(r, raca).some(([nome]) => nome === 'Propósito de Criação')
}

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
  const titulos = classe.id === 'vassalo' ? TREINOS_DO_VASSALO.filter(([n]) => e.classe!.nivel >= n).map(([, p]) => p) : []
  return [...fixas, ...opcoes, ...titulos]
}

export type Treinamento = {
  fixas: Treino[]
  raca: Treino[]
  origem: Treino[]
  classe: Treino[]
  inteligencia: Treino[]
  outras: Treino[]
  /** Quantas da lista da classe se escolhem (as da classe e as trocadas de uma origem do Heróis de Arton). */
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
  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  const vistas = new Set<string>()
  const novas = (l: Treino[]) => l.filter((t) => t === 'oficio' || (!vistas.has(t) && Boolean(vistas.add(t))))
  const fixas = classe ? novas(treinosDaClasse(classe, e)) : []
  const raca = novas(treinosDaRaca(e.raca))
  const daOrigem = origem ? treinosDaOrigem(origem, e.origem!) : []
  const origemNovas = novas(daOrigem)
  const trocas = origem?.livro === 'Heróis de Arton' ? daOrigem.length - origemNovas.length : 0
  const quantasClasse = classe ? classe.quantas + trocas : 0
  const quantasInteligencia = classe ? Math.max(0, e.atributos.int ?? 0) : 0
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
}
type Bonus = { pericias?: Partial<Record<string, number>>; pv?: number; pm?: number }

const em = (valor: number, ...ids: PericiaId[]): Bonus => ({ pericias: Object.fromEntries(ids.map((p) => [p, valor])) })
const de = (valor: number, ...ids: PericiaId[]) => () => em(valor, ...ids)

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
  citadino: () => em(2, ...PERICIAS.map((p) => p.id).filter((p) => CHAVE[p] === 'car' && p !== 'adestramento')),
  antenas: ({ tormenta }) => em(tormenta, 'iniciativa', 'percepcao', 'vontade'),
  'articulacoes-flexiveis': ({ tormenta }) => em(tormenta, 'acrobacia', 'furtividade', 'reflexos'),
  'maos-membranosas': ({ tormenta }) => em(tormenta, 'atletismo', 'fortitude'),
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
  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  return [...new Set([...(origem ? poderesDaOrigem(origem, e.origem!) : []), ...e.poderes.map((p) => p.id)])]
}

const daTormenta = (ids: string[]) => ids.filter((id) => poderDe(id)?.tipo === 'tormenta').length

const linhagem = (e: Escolhas) => {
  const classe = classeDe(e.classe?.id)
  return classe && opcoesDaClasse(classe, e.classe!).find((o) => ['draconica', 'feerica', 'rubra', 'abencoada'].includes(o.id))?.id
}

/** Poderes da linhagem rubra que contam como da Tormenta, menos para perda de Carisma (livro base, p. 39; Heróis de Arton, p. 54). */
const RUBROS = ['arcanista/heranca-aprimorada', 'arcanista/heranca-superior', 'arcanista/apoteose-rubra']
const contamTormenta = (e: Escolhas, ids: string[]) => daTormenta(ids) + (linhagem(e) === 'rubra' ? ids.filter((id) => RUBROS.includes(id)).length : 0)

/** O que os poderes marcados somam nos atributos. */
export function atributosDosPoderes(e: Escolhas): Partial<Record<AtributoId, number>> {
  const r: Partial<Record<AtributoId, number>> = {}
  const somar = (a: AtributoId, n: number) => (r[a] = (r[a] ?? 0) + n)
  const tem = (id: string) => e.poderes.some((p) => p.id === id)
  for (const p of e.poderes) for (const [a, n] of Object.entries(p.atributos ?? {})) somar(a as AtributoId, n)
  if (tem('arcanista/heranca-superior') && linhagem(e) === 'feerica') somar('car', 2)
  if (tem('arcanista/heranca-superior') && linhagem(e) === 'abencoada') somar('sab', 1)
  if (tem('arcanista/apoteose-celestial')) (somar('sab', 1), somar('con', -1))
  return r
}

const NIVEIS_DO_VASSALO = [2, 4, 6, 7, 9, 12, 14, 16, 18]
/** Poderes que a classe dá até o nível, de classe ou gerais. */
export function poderesDaClasse(e: ClasseEscolhida): number {
  return classeDe(e.id)?.semPoderes ? NIVEIS_DO_VASSALO.filter((n) => n <= e.nivel).length : e.nivel - 1
}
/** Marcados que gastam escolha: os que a devoção concede não contam. */
export function poderesGastos(e: Escolhas): number {
  const concedidos = e.poderes.filter((p) => poderDe(p.id)?.deuses?.includes(e.divindade)).length
  return e.poderes.reduce((s, p) => s + quantasVezes(p), 0) - Math.min(concedidos, quantosConcedidos(devocaoDe(e.divindade), e.classe, e.fundamentalista))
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
  const { nivel } = e.classe!
  const classe = classeDe(e.classe!.id)!
  const poderes = poderesTotais(e)
  const tormenta = contamTormenta(e, poderes)
  const c: Contexto = {
    nivel,
    atr: (a) => e.atributos[a] ?? 0,
    tormenta: 1 + Math.floor((tormenta - 1) / 2),
    daTormenta: tormenta,
    linhagem: linhagem(e),
    chave: opcoesDaClasse(classe, e.classe!).find((o) => o.pmAtributo)?.pmAtributo ?? classe.pmAtributo ?? 'int',
    nota: (id) => e.poderes.find((p) => p.id === id)?.nota ?? '',
  }
  const raca = racaDe(e.raca?.id)
  const chaves = raca && e.raca ? [raca.id, ...opcoesMarcadas(raca, e.raca).map((o) => `${raca.id}/${o.id}`)] : []
  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  const devocao = devocaoDe(e.divindade)
  return [
    // Devoção Ampla (Deuses de Arton, p. 11).
    devocao?.ampla && podeSerDevoto(devocao, e.raca, e.classe).ok ? { pm: 2 * patamar(nivel) } : undefined,
    ...chaves.map((k) => BONUS_RACA[k]?.(c)),
    ...poderes.map((k) => BONUS_PODER[k]?.(c)),
    { pm: PM_VIRTUDES[Math.min(5, poderes.filter((k) => k.startsWith(VIRTUDE)).length)] },
    origem && temUnico(origem, e.origem!) ? BONUS_ORIGEM[origem.id]?.(c) : undefined,
    ...classe.habilidades.filter((h) => h.nivel <= nivel).map((h) => BONUS_CLASSE[h.nome]?.(nivel)),
  ].filter((b) => b !== undefined)
}

// Resultado -------------------------------------------------------------------------------------------------------

export type Calculo = { pv: number; pm: number; pericias: Partial<Record<PericiaId, number>>; oficios: Oficio[]; treinadas: string[]; /** Valor de qualquer perícia ou "oficio:nome", treinada ou não. */ valor: (id: string) => number }

/** PV, PM e perícias no nível escolhido. Nulo enquanto não há classe. */
export function calcular(e: Escolhas): Calculo | null {
  const classe = classeDe(e.classe?.id)
  if (!classe || !e.classe) return null
  const { nivel } = e.classe
  const atr = (a: AtributoId) => e.atributos[a] ?? 0
  const bonus = bonusEmVigor(e)
  const soma = (k: 'pv' | 'pm') => bonus.reduce((s, b) => s + (b[k] ?? 0), 0)
  const opcoes = opcoesDaClasse(classe, e.classe)

  // Dom da Esperança usa Sabedoria no lugar de Constituição.
  const vigor = atr(poderesTotais(e).includes('dom-da-esperanca') ? 'sab' : 'con')
  const [inicial, porNivel] = classe.pv
  const pv = inicial + vigor + opcoes.reduce((s, o) => s + (o.pvAtributo ? atr(o.pvAtributo) : 0), 0) + (nivel - 1) * Math.max(1, porNivel + vigor) + soma('pv')
  const pmAtributos = [classe.pmAtributo, ...opcoes.map((o) => o.pmAtributo)].filter((a) => a !== undefined)
  const pm = classe.pm * nivel + pmAtributos.reduce((s, a) => s + atr(a), 0) + soma('pm')

  const lista = treinadas(e)
  const treino = nivel >= 15 ? 6 : nivel >= 7 ? 4 : 2
  const valor = (id: string) =>
    Math.floor(nivel / 2) + atr(CHAVE[id as PericiaId] ?? 'int') + (lista.includes(id) ? treino : 0) + bonus.reduce((s, b) => s + (b.pericias?.[id.toLowerCase()] ?? 0), 0)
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
  const minha = classeBasica(e.classe.id)
  if (poder.so) r.push({ texto: `Ser ${classeDe(poder.so)!.nome.toLowerCase()}`, ok: e.classe.id === poder.so })
  else if (poder.classe !== minha) {
    const ok =
      PORTAS.some(([id, classe]) => (!classe || classe === poder.classe) && e.poderes.some((p) => p.id === id)) ||
      (e.classe.id === 'vassalo' && e.classe.nivel >= (VASSALO[poder.classe] ?? 99))
    r.push({ texto: `Ser ${classeDe(poder.classe)!.nome.toLowerCase()}`, ok })
  }
  if (PROIBIDOS[e.classe.id] === poder.id) r.push({ texto: `Não ser ${classeDe(e.classe.id)!.nome.toLowerCase()}`, ok: false })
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
  const classe = classeDe(e.classe?.id)
  const nivel = e.classe?.nivel ?? 0
  const outros = poderesTotais(e).filter((id) => id !== poder.id)
  const nota = (id: string) => e.poderes.find((p) => p.id === id)?.nota ?? ''
  const circulo = classe?.circulos?.filter((n) => n <= nivel).length ?? 0
  const habilidades = habilidadesDaClasse(e.classe)
  const devocao = devocaoDe(e.divindade)
  const nomes = outros.map((id) => poderDe(id)!.nome)
  /** Tudo que se tem e pode servir de pré-requisito, pelo nome. */
  const meus = new Set([...nomes, ...habilidades].map(idDe))

  const treinado = (nome: string) => {
    const id = ID_PERICIA.get(nome)
    if (id) return lista.includes(id)
    const oficio = nome.match(/^Ofício \((.+)\)$/)?.[1]
    return oficio ? lista.some((t) => t.toLowerCase() === `oficio:${oficio}`) : null
  }
  /** Poder, habilidade de classe ou a própria classe, pelo nome. */
  const possui = (nome: string): boolean | null => {
    const foco = nome.match(/^(.+) \((.+)\)$/)
    if (foco) return outros.includes(idDe(foco[1])) && idDe(nota(idDe(foco[1]))).includes(idDe(foco[2]))
    if (meus.has(idDe(nome)) || classe?.nome === nome) return true
    if (classe?.varianteDe && classeDe(classe.varianteDe)?.nome === nome) return true
    return CONHECIDOS.has(idDe(nome)) ? false : null
  }
  /** "A ou B": basta um; se nenhum e algum não dá para conferir, fica em dúvida. */
  const algum = (partes: string[], f: (p: string) => boolean | null) => {
    const r = partes.map(f)
    return r.includes(true) ? true : r.includes(null) ? null : false
  }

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
    if (p === 'Magias divinas') return circulo >= 1 ? null : false
    if ((m = p.match(/^(Um|Dois) poder(?:es)? de (.+)$/))) return nomes.filter((n) => comecaCom(m![2], n)).length >= (m[1] === 'Um' ? 1 : 2)
    if (p === 'Ter um familiar') return meus.has('familiar') || null
    if (p === 'Não ter Forma Selvagem') return !meus.has('forma-selvagem')
    if (p === 'Devoto de um deus maior') return Boolean(devocao) && !devocao!.ampla
    if ((m = p.match(/^Devoto de (.+)$/)) && p !== 'Devoto de um deus de energia positiva') return m[1].split(/, | ou /).includes(e.divindade)
    if (p === 'Não ser humano') return e.raca ? e.raca.id !== 'humano' : null
    if (p === 'Outro poder de grupo') return outros.some((id) => poderDe(id)?.tipo === 'grupo' && id !== 'exercito-de-um-grupo-so')
    if (p === 'Devoto de um deus de energia positiva') return devocao ? { Positiva: true, Qualquer: null, Negativa: false }[devocao.energia] : false
    if ((m = p.match(/^Proficiência com (armaduras pesadas|escudos)$/))) {
      const qual = m[1] === 'escudos' ? 'escudos' : 'pesadas'
      if (classe?.proficiencias.includes(qual) || (qual === 'pesadas' && classe?.id === 'vassalo' && nivel >= 3)) return true
      return outros.includes('proficiencia') && idDe(nota('proficiencia')).includes(qual.slice(0, -1))
    }
    return algum(p.split(' ou '), possui)
  }

  const r = poder.pre.map((texto) => ({ texto, ok: conferir(texto) }))
  if (poder.deuses) r.unshift({ texto: `Devoto de ${poder.deuses.join(' ou ')}`, ok: poder.deuses.includes(e.divindade) })
  if (poder.racas) {
    const minhas = e.raca ? [e.raca.id, ...Object.values(e.raca.opcoes ?? {}).flat().map((o) => `${e.raca!.id}/${o}`)] : []
    r.unshift({ texto: poder.racas.map(nomeDaRaca).join(', '), ok: poder.racas.some((x) => minhas.includes(x)) })
  }
  return [...daMinhaClasse(poder, e), ...r]
}

/** Parte da ficha que não é editada na tela: o editor grava os números e mantém isto como está. */
export function daCriacao(s: Sheet | undefined): Omit<Sheet, 'atributos' | 'pericias' | 'oficios'> {
  const { atributos: _a, pericias: _p, oficios: _o, ...resto } = s ?? {}
  return resto
}
