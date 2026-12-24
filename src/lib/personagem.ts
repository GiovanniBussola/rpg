import { classeDe, opcoesDaClasse, type Classe, type ClasseEscolhida, type Treino } from './classes'
import { idDe } from './livros'
import { origemDe, poderesDaOrigem, temUnico, treinosDaOrigem, type OrigemEscolhida } from './origens'
import { OUTRAS_RACAS, PODERES, poderDe, type Poder, type PoderEscolhido } from './poderes'
import { beneficiosDe, opcoesMarcadas, racaDe, type RacaEscolhida } from './racas'
import { ATRIBUTOS, PERICIAS, type AtributoId, type Oficio, type PericiaId, type Sheet } from './sheet'

/**
 * Contas da criação de personagem (livro base, cap. 1 e 2): perícias treinadas, PV, PM, valores de perícia
 * e pré-requisitos dos poderes. É a única conta pelas regras do sistema; depois de criado, a ficha não recalcula nada.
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
  atributos: Partial<Record<AtributoId, number>>
  raca: RacaEscolhida | null
  classe: ClasseEscolhida | null
  origem: OrigemEscolhida | null
  divindade: string
  poderes: PoderEscolhido[]
  pericias: EscolhaPericias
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

const patamar = (nivel: number) => (nivel >= 17 ? 4 : nivel >= 11 ? 3 : nivel >= 5 ? 2 : 1)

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
  const nomes = (f: FonteOficio) => (e.pericias.oficios[f] ?? '').split(',').map((n) => n.trim()).filter(Boolean)
  const vistas = new Set<string>()
  return FONTES.flatMap(([f, k]) => (t[k] as Treino[]).flatMap((p) => (p === 'oficio' ? nomes(f).map((n) => `oficio:${n}`) : [p]))).filter((p) => {
    const id = p.toLowerCase()
    return !vistas.has(id) && Boolean(vistas.add(id))
  })
}

// Bônus fixos -----------------------------------------------------------------------------------------------------

type Contexto = { nivel: number; atr: (a: AtributoId) => number; /** Bônus que cresce a cada dois outros poderes da Tormenta. */ tormenta: number }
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
}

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

/** Ids de todos os poderes gerais: os marcados e os que vêm da origem. */
export function poderesTotais(e: Escolhas): string[] {
  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  return [...new Set([...(origem ? poderesDaOrigem(origem, e.origem!) : []), ...e.poderes.map((p) => p.id)])]
}

const daTormenta = (ids: string[]) => ids.filter((id) => poderDe(id)?.tipo === 'tormenta').length

/** Carisma que os poderes da Tormenta tiram (livro base, p. 136). Não é descontado: linhagem rubra e outros casos mudam a conta. */
export function carismaPerdido(e: Escolhas): number {
  const ids = poderesTotais(e)
  const n = daTormenta(ids) - (ids.includes('afinidade-com-a-tormenta') ? 1 : 0)
  return n > 0 ? 1 + Math.floor((n - 1) / 2) : 0
}

function bonusEmVigor(e: Escolhas): Bonus[] {
  const { nivel } = e.classe!
  const poderes = poderesTotais(e)
  const c: Contexto = { nivel, atr: (a) => e.atributos[a] ?? 0, tormenta: 1 + Math.floor((daTormenta(poderes) - 1) / 2) }
  const raca = racaDe(e.raca?.id)
  const chaves = raca && e.raca ? [raca.id, ...opcoesMarcadas(raca, e.raca).map((o) => `${raca.id}/${o.id}`)] : []
  const origem = temOrigem(e.raca) ? origemDe(e.origem?.id) : undefined
  return [
    ...chaves.map((k) => BONUS_RACA[k]?.(c)),
    ...poderes.map((k) => BONUS_PODER[k]?.(c)),
    origem && temUnico(origem, e.origem!) ? BONUS_ORIGEM[origem.id]?.(c) : undefined,
    ...classeDe(e.classe!.id)!.habilidades.filter((h) => h.nivel <= nivel).map((h) => BONUS_CLASSE[h.nome]?.(nivel)),
  ].filter((b) => b !== undefined)
}

// Resultado -------------------------------------------------------------------------------------------------------

export type Calculo = { pv: number; pm: number; pericias: Partial<Record<PericiaId, number>>; oficios: Oficio[]; treinadas: string[] }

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
  const valor = (id: string, chave: AtributoId) =>
    Math.floor(nivel / 2) + atr(chave) + (lista.includes(id) ? treino : 0) + bonus.reduce((s, b) => s + (b.pericias?.[id.toLowerCase()] ?? 0), 0)
  return {
    pv: Math.max(1, pv),
    pm: Math.max(0, pm),
    pericias: Object.fromEntries(
      PERICIAS.filter((p) => lista.includes(p.id) || !SO_TREINADA.includes(p.id)).map((p) => [p.id, valor(p.id, CHAVE[p.id])]),
    ),
    oficios: lista.filter((t) => t.startsWith('oficio:')).map((t) => ({ nome: t.slice(7), valor: valor(t, 'int') })),
    treinadas: lista,
  }
}

// Pré-requisitos --------------------------------------------------------------------------------------------------

/** `ok` nulo: o sistema não tem como conferir. */
export type Requisito = { texto: string; ok: boolean | null }

const SIGLAS: Record<string, AtributoId> = Object.fromEntries(ATRIBUTOS.map((a) => [a.sigla[0] + a.sigla.slice(1).toLowerCase(), a.id]))
const ID_PERICIA = new Map(PERICIAS.map((p) => [p.nome as string, p.id as string]))
const IDS_PODERES = new Set(PODERES.map((p) => p.id))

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
  const habilidades = classe?.habilidades.filter((h) => h.nivel <= nivel).map((h) => h.nome) ?? []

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
    if (outros.includes(idDe(nome)) || habilidades.includes(nome) || classe?.nome === nome) return true
    if (classe?.varianteDe && classeDe(classe.varianteDe)?.nome === nome) return true
    return IDS_PODERES.has(idDe(nome)) || HABILIDADES_CITADAS.includes(nome) ? false : null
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
    if ((m = p.match(/^(\d) poder(?:es)? da Tormenta$/))) return daTormenta(outros) >= Number(m[1])
    if ((m = p.match(/^Treinado em (.+)$/))) return algum(m[1].split(' ou '), treinado)
    if ((m = p.match(/^Magias de (\d)º círculo$/))) return circulo >= Number(m[1])
    if (p === 'Magias') return circulo >= 1
    if (p === 'Habilidade Magias') return habilidades.includes('Magias')
    if (p === 'Magias divinas') return circulo >= 1 ? null : false
    if (p === 'Não ser humano') return e.raca ? e.raca.id !== 'humano' : null
    if (p === 'Outro poder de grupo') return outros.some((id) => poderDe(id)?.tipo === 'grupo' && id !== 'exercito-de-um-grupo-so')
    if (p === 'Devoto de um deus de energia positiva') return e.divindade ? null : false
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
  return r
}

/** Habilidades de classe que servem de pré-requisito. */
const HABILIDADES_CITADAS = ['Briga', 'Fúria', 'Abençoado', 'Devoto Fiel', 'Paladino', 'Clérigo']

/** Parte da ficha que não é editada na tela: o editor grava os números e mantém isto como está. */
export function daCriacao(s: Sheet | undefined): Omit<Sheet, 'atributos' | 'pericias' | 'oficios'> {
  const { atributos: _a, pericias: _p, oficios: _o, ...resto } = s ?? {}
  return resto
}
