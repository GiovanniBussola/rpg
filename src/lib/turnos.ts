// Ordem dos turnos de uma cena (0025_turnos.sql). Quem participa vem dos tokens; a tabela guarda só a ordem.

import type { Character, Token, Turnos } from './types'

/** Todos os NPCs agem no turno do Mestre. */
export const MESTRE = 'mestre'

export type Participante = {
  /** Id do personagem ou MESTRE. */
  quem: string
  /** Rolagem que definiu a posição. Nula = ainda não rolou. */
  roll: string | null
  /** Total da iniciativa. Nulo com roll preenchido = rolagem escondida. */
  valor: number | null
}

/** Personagens com token na cena, na ordem do cadastro, e o Mestre no fim. */
export function presentesNaCena(characters: Character[], tokens: Token[]): string[] {
  const naCena = new Set(tokens.map((t) => t.character_id))
  return [...characters.filter((c) => naCena.has(c.id)).map((c) => c.id), MESTRE]
}

/** A ordem salva seguida de quem está na cena e ainda não tem lugar. Inclui quem saiu da cena, para não perder o lugar. */
function ordemCompleta(turnos: Turnos | null, presentes: string[]): Participante[] {
  const ordem = turnos?.ordem ?? []
  const novos = presentes.filter((p) => !ordem.some((o) => o.quem === p))
  return [...ordem, ...novos.map((quem) => ({ quem, roll: null, valor: null }))]
}

/** Lista mostrada na box: só quem está na cena. */
export function ordemDaCena(turnos: Turnos | null, presentes: string[]): Participante[] {
  return ordemCompleta(turnos, presentes).filter((o) => presentes.includes(o.quem))
}

/** Passa a vez (1) ou volta (-1). Do último para o primeiro, a rodada avança em um; na volta, recua. */
export function passarVez(turnos: Turnos, presentes: string[], sentido: 1 | -1): Pick<Turnos, 'vez' | 'rodada'> {
  const ordem = ordemCompleta(turnos, presentes)
  let i = ordem.findIndex((o) => o.quem === turnos.vez)
  let rodada = turnos.rodada
  // O Mestre está sempre presente, então a volta sempre encontra alguém.
  do {
    i += sentido
    if (i >= ordem.length) {
      i = 0
      rodada++
    } else if (i < 0) {
      i = ordem.length - 1
      rodada--
    }
  } while (!presentes.includes(ordem[i].quem))
  return { vez: ordem[i].quem, rodada: Math.max(1, rodada) }
}

/** Troca alguém de lugar com o vizinho de cima (-1) ou de baixo (1) na lista mostrada. */
export function moverNaOrdem(turnos: Turnos | null, presentes: string[], quem: string, sentido: 1 | -1): Participante[] {
  const visiveis = ordemDaCena(turnos, presentes)
  const vizinho = visiveis[visiveis.findIndex((o) => o.quem === quem) + sentido]
  const ordem = ordemCompleta(turnos, presentes)
  if (!vizinho) return ordem
  const a = ordem.findIndex((o) => o.quem === quem)
  const b = ordem.findIndex((o) => o.quem === vizinho.quem)
  ;[ordem[a], ordem[b]] = [ordem[b], ordem[a]]
  return ordem
}
