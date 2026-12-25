import { classeDe, nivelDe, type ClasseEscolhida } from './classes'
import { SEM_PERICIAS, calcular, chaveDoOficio, habilidadesDaClasse, outrosAtributos, type Escolhas } from './personagem'
import { modificadores, racaDe } from './racas'
import { ATRIBUTOS, PERICIAS, type AtributoId, type Oficio, type PericiaId, type Sheet } from './sheet'
import type { Character } from './types'

/**
 * Subir de nível e editar as escolhas de um personagem pronto (livro base, p. 35). A ficha não é refeita: cada número muda só
 * pela diferença entre o que as regras dão antes e depois, então o que foi ajustado à mão continua valendo.
 */

export const NIVEL_MAX = 20

/** As escolhas guardadas na ficha, no formato das contas da criação. */
export const daFicha = (s: Sheet): Escolhas => ({
  atributos: s.atributos ?? {},
  raca: s.raca ?? null,
  classe: s.classe ?? null,
  multiclasse: s.multiclasse ?? [],
  origem: s.origem ?? null,
  divindade: s.divindade ?? '',
  fundamentalista: Boolean(s.fundamentalista),
  poderes: s.poderes ?? [],
  pericias: SEM_PERICIAS,
  prontas: s.treinadas ?? [],
  distincoes: s.distincoes ?? [],
  idade: s.idade ?? '',
  complicacoes: s.complicacoes ?? [],
})

/** O que as escolhas gravam na ficha, sem os números. O que está vazio fica de fora. */
export const paraFicha = (e: Escolhas): Sheet => ({
  ...(e.raca ? { raca: e.raca } : {}),
  ...(e.classe ? { classe: e.classe } : {}),
  ...(e.multiclasse.length > 0 ? { multiclasse: e.multiclasse } : {}),
  ...(e.origem ? { origem: e.origem } : {}),
  ...(e.divindade ? { divindade: e.divindade, ...(e.fundamentalista ? { fundamentalista: true as const } : {}) } : {}),
  poderes: e.poderes,
  ...(e.distincoes.length > 0 ? { distincoes: e.distincoes } : {}),
  ...(e.idade ? { idade: e.idade } : {}),
  ...(e.complicacoes.length > 0 ? { complicacoes: e.complicacoes } : {}),
})

const somaDe = (e: Escolhas, a: AtributoId) => {
  const raca = racaDe(e.raca?.id)
  return (raca && e.raca ? (modificadores(raca, e.raca)[a] ?? 0) : 0) + (outrosAtributos(e)[a] ?? 0)
}

/** As escolhas novas com os atributos já mudados pela diferença de raça, poderes e idade. */
export function comAtributos(antes: Escolhas, depois: Escolhas): Escolhas {
  const mudou = ATRIBUTOS.map((a) => [a.id, somaDe(depois, a.id) - somaDe(antes, a.id)] as const).filter(([, n]) => n !== 0)
  return { ...depois, atributos: { ...antes.atributos, ...Object.fromEntries(mudou.map(([a, n]) => [a, (antes.atributos[a] ?? 0) + n])) } }
}

/** Uma linha de "o que muda": nome, valor de antes (nulo = vazio) e de depois. */
export type Mudanca = { nome: string; antes: number | null; depois: number }
export type Evolucao = { patch: Partial<Character> & { sheet: Sheet }; mudancas: Mudanca[]; pericias: Mudanca[] }

/** A ficha com as escolhas novas. Sem `ajustar`, os números ficam como estão. */
export function evoluir(c: Character, depois: Escolhas, ajustar: boolean): Evolucao {
  const ficha = c.sheet ?? {}
  const antes = daFicha(ficha)
  const { atributos, pericias: valores, oficios: outros } = ficha
  const sheet: Sheet = { atributos, pericias: valores, oficios: outros, ...paraFicha(depois), treinadas: depois.prontas ?? [] }
  const a = calcular(antes)
  const b = calcular(depois)
  if (!ajustar || !a || !b) return { patch: { sheet }, mudancas: [], pericias: [] }

  const mudancas: Mudanca[] = []
  const mudar = (lista: Mudanca[], nome: string, de: number | null, para: number) => {
    if (de !== para) lista.push({ nome, antes: de, depois: para })
    return para
  }
  const hp_max = mudar(mudancas, 'PV', c.hp_max, c.hp_max === null ? b.pv : Math.max(1, c.hp_max + b.pv - a.pv))
  const mp_max = mudar(mudancas, 'PM', c.mp_max, c.mp_max === null ? b.pm : Math.max(0, c.mp_max + b.pm - a.pm))
  /** Os atuais sobem junto com o máximo; se ele cai, só não passam dele. */
  const atual = (v: number | null, max: number, antigo: number | null) => {
    const sobe = max - (antigo ?? max)
    return v === null ? null : sobe > 0 ? v + sobe : Math.min(v, max)
  }

  sheet.atributos = { ...depois.atributos }
  for (const { id, nome } of ATRIBUTOS) {
    const novo = depois.atributos[id]
    if (novo !== undefined) mudar(mudancas, nome, antes.atributos[id] ?? null, novo)
  }

  const pericias: Mudanca[] = []
  sheet.pericias = { ...ficha.pericias }
  for (const { id, nome } of PERICIAS) {
    const v = ficha.pericias?.[id as PericiaId]
    const nova = b.pericias[id as PericiaId]
    // Vazia continua vazia, a não ser que agora seja treinada.
    if (v !== undefined) sheet.pericias[id as PericiaId] = mudar(pericias, nome, v, v + b.valor(id) - a.valor(id))
    else if (nova !== undefined && b.treinadas.includes(id) && !a.treinadas.includes(id)) sheet.pericias[id as PericiaId] = mudar(pericias, nome, null, nova)
  }
  const oficios: Oficio[] = (ficha.oficios ?? []).map((o) => {
    const id = chaveDoOficio(o.nome, b.treinadas)
    return { nome: o.nome, valor: mudar(pericias, `Ofício (${o.nome})`, o.valor, o.valor + b.valor(id) - a.valor(chaveDoOficio(o.nome, a.treinadas))) }
  })
  const jaTem = new Set(oficios.map((o) => o.nome.toLowerCase()))
  sheet.oficios = [...oficios, ...b.oficios.filter((o) => !jaTem.has(o.nome.toLowerCase())).map((o) => ({ nome: o.nome, valor: mudar(pericias, `Ofício (${o.nome})`, null, o.valor) }))]

  return { patch: { sheet, hp_max, mp_max, hp: atual(c.hp, hp_max, c.hp_max), mp: atual(c.mp, mp_max, c.mp_max) }, mudancas, pericias }
}

/** O que a classe que subiu dá exatamente neste nível: habilidades e círculo de magia novo. */
export function novidadesDoNivel(e: ClasseEscolhida | undefined) {
  const classe = classeDe(e?.id)
  if (!classe || !e) return { habilidades: [], titulos: [], circulo: 0 }
  const { nivel } = e
  const habilidades = classe.habilidades.filter((h) => h.nivel === nivel)
  const tinha = new Set(habilidadesDaClasse({ ...e, nivel: nivel - 1 }))
  return {
    habilidades,
    /** Do vassalo: habilidades de outras classes dadas pelos títulos. */
    titulos: habilidadesDaClasse(e).filter((n) => !tinha.has(n) && !habilidades.some((h) => h.nome === n)),
    circulo: (classe.circulos?.indexOf(nivel) ?? -1) + 1,
  }
}

/** Palpite das treinadas pelos valores da ficha, para quem não foi criado pelo site: o treino soma pelo menos 2. */
export function treinadasPelosNumeros(s: Sheet, e: Escolhas): string[] {
  const c = calcular({ ...e, prontas: [] })
  if (!c) return []
  const nivel = nivelDe(e)
  const treino = nivel >= 15 ? 6 : nivel >= 7 ? 4 : 2
  return [
    ...PERICIAS.filter((p) => (s.pericias?.[p.id] ?? -99) >= c.valor(p.id) + treino).map((p) => p.id),
    ...(s.oficios ?? []).filter((o) => o.valor >= c.valor(`oficio:${o.nome}`) + treino).map((o) => `oficio:${o.nome}`),
  ]
}
