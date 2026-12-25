/**
 * Ficha mínima para rolagens: o mestre informa os valores totais de cada atributo e perícia
 * (ex.: Sabedoria 6, Fortitude 15). A criação do personagem (`personagem.ts`) e o subir de nível (`evolucao.ts`)
 * calculam valores pelas regras; fora isso, a ficha guarda o que for digitado.
 */

import type { ClasseEscolhida } from './classes'
import type { Marcada } from './opcionais'
import type { OrigemEscolhida } from './origens'
import type { PoderEscolhido } from './poderes'
import type { RacaEscolhida } from './racas'

export type Oficio = { nome: string; valor: number }

export type Sheet = {
  atributos?: Partial<Record<AtributoId, number>>
  pericias?: Partial<Record<PericiaId, number>>
  oficios?: Oficio[]
  /** Raça escolhida ao criar o personagem. Os modificadores (e os aumentos dos poderes) já estão somados em `atributos`. */
  raca?: RacaEscolhida
  /** Classe, nível, origem, divindade e poderes da criação. São informativos: PV, PM e perícias já saíram calculados. */
  classe?: ClasseEscolhida
  /** As outras classes: o nível do personagem é a soma de todas. */
  multiclasse?: ClasseEscolhida[]
  origem?: OrigemEscolhida
  /** `id` da devoção (`deuses.ts`). */
  divindade?: string
  fundamentalista?: true
  poderes?: PoderEscolhido[]
  /** Distinções em que foi admitido (`distincoes.ts`). */
  distincoes?: Marcada[]
  /** Faixa de idade e complicações (`opcionais.ts`). Sem idade é jovem, que não muda nada. */
  idade?: string
  complicacoes?: Marcada[]
  /** Perícias treinadas na criação: ids de perícia e "oficio:nome". */
  treinadas?: string[]
}

export const ATRIBUTOS = [
  { id: 'for', nome: 'Força', sigla: 'FOR' },
  { id: 'des', nome: 'Destreza', sigla: 'DES' },
  { id: 'con', nome: 'Constituição', sigla: 'CON' },
  { id: 'int', nome: 'Inteligência', sigla: 'INT' },
  { id: 'sab', nome: 'Sabedoria', sigla: 'SAB' },
  { id: 'car', nome: 'Carisma', sigla: 'CAR' },
] as const

export type AtributoId = (typeof ATRIBUTOS)[number]['id']

/** Perícias de Tormenta20 Edição Jogo do Ano. Ofício fica de fora porque tem várias entradas (ver `oficios`). */
export const PERICIAS = [
  { id: 'acrobacia', nome: 'Acrobacia' },
  { id: 'adestramento', nome: 'Adestramento' },
  { id: 'atletismo', nome: 'Atletismo' },
  { id: 'atuacao', nome: 'Atuação' },
  { id: 'cavalgar', nome: 'Cavalgar' },
  { id: 'conhecimento', nome: 'Conhecimento' },
  { id: 'cura', nome: 'Cura' },
  { id: 'diplomacia', nome: 'Diplomacia' },
  { id: 'enganacao', nome: 'Enganação' },
  { id: 'fortitude', nome: 'Fortitude' },
  { id: 'furtividade', nome: 'Furtividade' },
  { id: 'guerra', nome: 'Guerra' },
  { id: 'iniciativa', nome: 'Iniciativa' },
  { id: 'intimidacao', nome: 'Intimidação' },
  { id: 'intuicao', nome: 'Intuição' },
  { id: 'investigacao', nome: 'Investigação' },
  { id: 'jogatina', nome: 'Jogatina' },
  { id: 'ladinagem', nome: 'Ladinagem' },
  { id: 'luta', nome: 'Luta' },
  { id: 'misticismo', nome: 'Misticismo' },
  { id: 'nobreza', nome: 'Nobreza' },
  { id: 'percepcao', nome: 'Percepção' },
  { id: 'pilotagem', nome: 'Pilotagem' },
  { id: 'pontaria', nome: 'Pontaria' },
  { id: 'reflexos', nome: 'Reflexos' },
  { id: 'religiao', nome: 'Religião' },
  { id: 'sobrevivencia', nome: 'Sobrevivência' },
  { id: 'vontade', nome: 'Vontade' },
] as const

export type PericiaId = (typeof PERICIAS)[number]['id']

/** Um teste que pode ser rolado: chave estável (para o seletor), nome exibido e valor da ficha. */
export type Teste = { key: string; nome: string; valor: number; grupo: 'Atributos' | 'Perícias' }

/** Lista os testes preenchidos na ficha, na ordem do livro. Ofícios entram entre as perícias, em ordem alfabética. */
export function testesDaFicha(sheet: Sheet | null | undefined): Teste[] {
  const s = sheet ?? {}
  const out: Teste[] = []
  for (const a of ATRIBUTOS) {
    const v = s.atributos?.[a.id]
    if (typeof v === 'number') out.push({ key: `a:${a.id}`, nome: a.nome, valor: v, grupo: 'Atributos' })
  }
  const pericias: Teste[] = []
  for (const p of PERICIAS) {
    const v = s.pericias?.[p.id]
    if (typeof v === 'number') pericias.push({ key: `p:${p.id}`, nome: p.nome, valor: v, grupo: 'Perícias' })
  }
  for (const o of s.oficios ?? []) {
    if (o.nome.trim()) pericias.push({ key: `o:${o.nome.trim()}`, nome: `Ofício (${o.nome.trim()})`, valor: o.valor, grupo: 'Perícias' })
  }
  pericias.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  return [...out, ...pericias]
}

/** "+5", "-2" ou "" para zero. */
export function sinal(n: number): string {
  return n === 0 ? '' : n > 0 ? `+${n}` : `${n}`
}
